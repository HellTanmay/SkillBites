import jwt from "jsonwebtoken";
import { randomBytes, createHash } from "node:crypto";
import Session from "../Models/Session.js";
import Course from "../Models/Course.js";
import AppError from "../utils/error.js";

const week = 7 * 86400000;
const digest = value => createHash("sha256").update(value).digest("hex");
const secret = () => randomBytes(32).toString("base64url");
const unauthorized = () => new AppError("Please sign in again", 401);

function options() {
  const secure = process.env.NODE_ENV === "production";
  return { httpOnly: true, secure, sameSite: secure ? "none" : "lax", path: "/" };
}

function issue(res, session, refresh, user) {
  const token = jwt.sign({ sub: user.id, sid: session.id }, process.env.JWT_SECRET,
    { expiresIn: "10m", algorithm: "HS256" });
  res.cookie("token", token, { ...options(), maxAge: 600000 });
  res.cookie("refresh", refresh, { ...options(), maxAge: session.expiresAt.getTime() - Date.now() });
  res.set("Cache-Control", "no-store");
}

export async function startSession(req, res, user) {
  if (req.cookies.refresh) await Session.deleteOne({ digest: digest(req.cookies.refresh) });
  const refresh = secret();
  const session = await Session.create({
    user: user._id, digest: digest(refresh), expiresAt: new Date(Date.now() + week)
  });
  issue(res, session, refresh, user);
}

export async function refresh(req, res) {
  if (!req.cookies.refresh) throw unauthorized();
  const next = secret();
  // Only one request can exchange a given refresh credential.
  const session = await Session.findOneAndUpdate(
    { digest: digest(req.cookies.refresh), expiresAt: { $gt: new Date() } },
    { $set: { digest: digest(next) } }, { returnDocument: "after" }
  ).populate("user", "verified");
  if (!session?.user?.verified) throw unauthorized();
  issue(res, session, next, session.user);
  res.json({ success: true });
}

function claims(token) {
  if (!token) throw unauthorized();
  try {
    const data = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    if (!data.sid || !data.sub) throw unauthorized();
    return data;
  } catch { throw unauthorized(); }
}

export async function logout(req, res) {
  let data;
  try { data = claims(req.cookies.token); } catch { /* Expired access cookie */ }
  const filters = [];
  if (data) filters.push({ _id: data.sid, user: data.sub });
  if (req.cookies.refresh) filters.push({ digest: digest(req.cookies.refresh) });
  if (filters.length) await Session.deleteMany({ $or: filters });
  for (const name of ["token", "refresh"]) res.clearCookie(name, options());
  res.json({ success: true });
}

export async function verifyToken(req, res, next) {
  const { sid, sub } = claims(req.cookies.token);
  const session = await Session.findOne({ _id: sid, user: sub, expiresAt: { $gt: new Date() } })
    .populate("user", "username role verified");
  const user = session?.user;
  if (!user?.verified) throw unauthorized();
  req.user = { id: user.id, username: user.username, role: user.role };
  res.set("Cache-Control", "no-store");
  next();
}

export const allow = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw new AppError("Forbidden", 403);
  next();
};

export const courseAccess = (...roles) => async (req, res, next) => {
  const { role, id } = req.user;
  if (!roles.includes(role)) throw new AppError("Forbidden", 403);
  const filter = role === "Instructor" ? { author: id } : { "enrolled.student": id };
  if (!await Course.exists({ _id: req.params.id, ...filter })) {
    throw new AppError("Course access denied", 403);
  }
  next();
};
