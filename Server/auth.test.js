import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import Session from "./Models/Session.js";
import Course from "./Models/Course.js";
import User from "./Models/user.js";
import { startSession, verifyToken, refresh, logout, allow, courseAccess } from "./Middleware/authMid.js";
import { register, editProfile } from "./Controllers/UserController.js";

const student = new User({ username: "Learner", role: "Student", verified: true });
const denied = { statusCode: 403 };
const unauthorized = { statusCode: 401 };

test("session cookies rotate, reflect current roles, and stop working on logout", async t => {
  process.env.JWT_SECRET = randomBytes(32).toString("hex");
  process.env.NODE_ENV = "production";
  let row;
  t.mock.method(Session, "create", async data => {
    row = new Session(data);
    return row;
  });
  t.mock.method(Session, "findOne", query => ({
    populate: async () => row && row.id === query._id && student.id === query.user ? { user: student } : null
  }));
  t.mock.method(Session, "findOneAndUpdate", (query, update) => ({
    populate: async () => {
      if (query.digest !== row.digest) return null;
      row.digest = update.$set.digest;
      return { id: row.id, expiresAt: row.expiresAt, user: student };
    }
  }));
  t.mock.method(Session, "deleteMany", async query => {
    assert.equal(query.$or[0]._id, row.id);
    row = null;
  });
  const cookies = {};
  const response = {
    cookie(name, value, options) {
      assert.ok(options.httpOnly && options.secure && options.sameSite === "none");
      cookies[name] = value;
    },
    clearCookie(name) { delete cookies[name]; },
    set() {}, json(body) { assert.deepEqual(body, { success: true }); }
  };
  await startSession({ cookies }, response, student);
  const first = { ...cookies };
  assert.notEqual(first.refresh, row.digest);
  await refresh({ cookies }, response);
  assert.notEqual(cookies.refresh, first.refresh);
  await assert.rejects(refresh({ cookies: first }, response), unauthorized);
  const req = { cookies: { ...cookies } };
  const originalRole = student.role;
  student.role = "Instructor";
  await verifyToken(req, response, () => {});
  assert.equal(req.user.role, "Instructor");
  student.role = originalRole;
  await logout({ cookies }, response);
  assert.deepEqual(cookies, {});
  await assert.rejects(verifyToken(req, response, () => {}), unauthorized);
  await assert.rejects(verifyToken({ cookies: { token: "invalid" } }, response, () => {}), unauthorized);
});

test("course access requires enrollment or instructor ownership", async t => {
  const req = { user: student, params: { id: "course" } };
  assert.throws(() => allow("Admin")(req, {}, () => {}), denied);
  const guard = courseAccess("Student", "Instructor");
  t.mock.method(Course, "exists", async filter => filter.author === student.id);
  await assert.rejects(guard(req, {}, () => {}), denied);
  req.user = { id: student.id, role: "Instructor" };
  let granted = false;
  await guard(req, {}, () => { granted = true; });
  assert.ok(granted);
});

test("registration and profile updates cannot grant privileges", async t => {
  const body = { role: "Admin", verified: true, password: "unused", email: "test@example.com", phone: "1234567890" };
  let error;
  await register({ body }, {}, err => { error = err; });
  assert.equal(error.statusCode, 400);
  let fields;
  t.mock.method(User, "findByIdAndUpdate", async (_, data) => { fields = data; return student; });
  await editProfile({ user: student, body }, { json() {} }, err => { throw err; });
  assert.deepEqual(fields, { phone: body.phone });
});

test("Express sends cookies only, denies student access to admin data, and revokes logout", async t => {
  const { default: express } = await import("express");
  const { default: cookieParser } = await import("cookie-parser");
  const { default: bcrypt } = await import("bcryptjs");
  const { default: routes } = await import("./Routes/UserRoute.js");
  const { ErrorHandler } = await import("./Middleware/errorHandler.js");
  process.env.JWT_SECRET = randomBytes(32).toString("hex");
  process.env.NODE_ENV = "development";
  const password = randomBytes(12).toString("hex");
  student.password = await bcrypt.hash(password, 4);
  t.mock.method(User, "findOne", async () => student);
  let current;
  t.mock.method(Session, "create", async data => (current = new Session(data)));
  t.mock.method(Session, "findOne", filter => ({
    populate: async () => filter._id === current?.id ? { user: student } : null
  }));
  t.mock.method(Session, "deleteMany", async () => { current = null; });
  const app = express();
  app.use(express.json(), cookieParser(), routes, ErrorHandler);
  const server = app.listen(0, "127.0.0.1");
  t.after(() => server.close());
  await new Promise(resolve => server.once("listening", resolve));
  const base = "http://127.0.0.1:" + server.address().port;
  const response = await fetch(base + "/Login", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "example@example.com", password })
  });
  assert.deepEqual(await response.json(), { success: true, role: "Student" });
  const cookies = response.headers.getSetCookie();
  assert.equal(cookies.length, 2);
  for (const cookie of cookies) {
    assert.match(cookie, /HttpOnly/);
    assert.match(cookie, /SameSite=Lax/);
  }
  const headers = { Cookie: cookies.map(value => value.split(";")[0]).join("; ") };
  assert.equal((await fetch(base + "/verify", { headers })).status, 200);
  assert.equal((await fetch(base + "/fetchAllUsers", { headers })).status, 403);
  assert.equal((await fetch(base + "/logout", { headers, method: "POST" })).status, 200);
  assert.equal((await fetch(base + "/verify", { headers })).status, 401);
});
