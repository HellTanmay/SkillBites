import User from "../Models/user.js";
import Verification from "../Models/verification.js";
import Purchase from "../Models/Orders.js";
import Course from "../Models/Course.js";

import fs from "fs";
import bcrypt from "bcryptjs";
import cloudinary from "../cloudinary.js";
import { startSession } from "../Middleware/authMid.js";
import { randomInt } from "node:crypto";
import AppError from "../utils/error.js";
import sendEmail from "../utils/sendMail.js";


export const register = async (req, res, next) => {
  try {
    const { username, email, password, role } = req.body;
    if (!["Instructor", "Student"].includes(role) || typeof password !== "string" || typeof email !== "string") throw new AppError("Invalid registration", 400);
    const userDoc = await User.create({
      username,
      email,
      password,
      role,
    });
    const otp = randomInt(1000, 10000);
    const hashedOtp = await bcrypt.hash(otp.toString(), 10);
    await Verification.create({
      userId: userDoc._id,
      otp: hashedOtp,
    });

    await sendEmail(
      email,
      "Verification Email",
      `<p>Your verification code is <p><b> ${otp} </b></p></p>`
    );

    res.status(200).json({
      success: true,
      message: "Email sent successfully",
      data: userDoc.email
    });
  } catch (err) {
    next(err);
  }
};

export const verifyEmail = async (req, res, next) => {
  try {
    const { email, otp } = req.body;
    if (typeof email !== "string" || !/^[0-9]{4}$/.test(String(otp))) throw new AppError("Invalid code", 400);
    const user = await User.findOne({ email, verified: false });
    if (!user) throw new AppError("Invalid code", 400);
    const verification = await Verification.findOneAndUpdate({
      userId: user.id, createdAt: { $gt: new Date(Date.now() - 600000) },
      $or: [{ attempts: { $lt: 5 } }, { attempts: { $exists: false } }]
    }, { $inc: { attempts: 1 } });
    if (!verification || !await bcrypt.compare(String(otp), verification.otp)) {
      throw new AppError("Invalid or expired code", 400);
    }
    const consumed = await Verification.deleteOne({ _id: verification._id, otp: verification.otp });
    if (!consumed.deletedCount) throw new AppError("Code already used", 400);
    user.verified = true;
    await user.save();
    await startSession(req, res, user);
    res.json({ success: true, role: user.role, message: "OTP verified successfully" });
  } catch (error) { next(error); }
};

export const resend_otp = async (req, res, next) => {
  try {
    const {  email } = req.body;
    if (typeof email !== "string") throw new AppError("Invalid email", 400);
    const user = await User.findOne({email, verified: false});
    if (!user) {
      throw new AppError("User not found", 404);
    }
    const otp = randomInt(1000, 10000);
    const hashedOtp = await bcrypt.hash(otp.toString(), 10);

    const existing = await Verification.findOne({ userId: user.id });
    if (existing && Date.now() - existing.createdAt.getTime() < 60000) throw new AppError("Wait a minute before requesting another code", 429);
    await Verification.findOneAndReplace({ userId: user.id }, {
      userId: user.id, otp: hashedOtp, attempts: 0, createdAt: new Date()
    }, { upsert: true });
    await sendEmail(
        email,
      "Resend Verification Email",
      `<p>Your new verification code is <b>${otp}</b></p>`
    );

    res.status(200).json({ 
        success: true, 
        message: "New OTP sent successfully" 
    });
  } catch (err) {
    next(err);
  }
};

export async function login(req, res) {
  const { email, password } = req.body;
  if (typeof email !== "string" || typeof password !== "string") throw new AppError("Invalid credentials", 400);
  const user = await User.findOne({ email });
  if (!user || !await bcrypt.compare(password, user.password)) throw new AppError("Invalid email or password", 401);
  if (!user.verified) return res.json({ success: "verify", data: user.email, message: "Please verify your email" });
  await startSession(req, res, user);
  res.json({ success: true, role: user.role });
}

export const verify = (req, res) => res.json(req.user);

export const profile=async(req,res,next)=>{
    try {
        let userId = req.user.id;
        const userDoc = await User.findById(userId).select("-password");
        if (!userDoc) {
          throw new AppError("User not found", 404);
        } 
          res.json(userDoc);
        
      } catch (error) {
        next(error);
      }
    
}

export const userProfile=async(req,res,next)=>{
  try {
      let {userId} = req.query;
      const userDoc = await User.findById(userId).select("username photo bio role");
      if (!userDoc) {
        throw new AppError("User not found", 404);
      } else {
        res.json(userDoc);
      }
    } catch (error) {
      next(error);
    }
  
}

export const editProfile=async(req,res,next)=>{
    let imageUrl;
    try {
      if (req.file) {
        const cloudRes = await cloudinary.uploader.upload(req.file.path, {
          folder: "avatar",
        });
        fs.unlinkSync(req.file.path);
        imageUrl = cloudRes.secure_url;
      }
      const { phone } = req.body;
      if (!/^\d{10}$/.test(phone)) {
        throw new AppError("Please provide a valid mobile number", 400);
      }

      const updateData = {
        ...(imageUrl && { photo: imageUrl }),
        ...Object.fromEntries(["username", "phone", "gender", "bio", "address"]
          .filter(key => typeof req.body[key] === "string").map(key => [key, req.body[key]])),
      };
      const info = req.user;
      const userDoc = await User.findByIdAndUpdate(info.id, updateData, {
        returnDocument: 'after',
        runValidators: true,
      });
      if (!userDoc) throw new AppError("User not found", 404);
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
}

export const getAllUser=async(req,res,next)=>{
    try {
        const users = await User.find({ role: "Student" }).select("-password");
        const purchases = await Promise.all(
          users.map(async (user) => {
            const purchases = await Purchase.find({ userId: user._id }).populate(
              "courseId",
              ["title"]
            );
            return {
              user: user.toObject(),
              purchases: purchases.map((purchase) => purchase.toObject()),
            };
          })
        );
        const instructors = await User.find({ role: "Instructor" }).select(
          "-password"
        );
        const courses = await Promise.all(
          instructors.map(async (user) => {
            const courses = await Course.find({ author: user._id });
            return {
              instructor: user.toObject(),
              courses: courses.map((course) => course.toObject()),
            };
          })
        );
        res.status(200).json({ success: true, data: purchases, data2: courses });
      } catch (error) {
        next(err);
      }
}

