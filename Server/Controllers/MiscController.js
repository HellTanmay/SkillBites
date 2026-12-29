import Course from "../Models/Course.js";
import Purchase from "../Models/Orders.js";
import User from "../Models/user.js";
import Category from "../Models/Category.js";
import Contact from "../Models/Contact.js";
import AppError from "../utils/error.js";
import razorpay from '../Razorypay.js'
import { createCertificate } from "../utils/createCertificate.js";

export const CreateCategory=async(req,res,next)=>{
    try {
        const role = req.user.role;
        const { category } = req.body;
        if (role !== "Admin") {
          throw new AppError("You are restricted from adding categories", 403);
        }
        await Category.create({
          name: category,
        });
        res.status(200).json({ success: true, data: "added" });
      } catch (error) {
        next(error);
      }
}
export const GetCategories=async(req,res,next)=>{
    try {
        const role = req.user.role;
        const categoryDoc = await Category.find();
        res.status(200).json({ success: true, data: categoryDoc });
      } catch (error) {
        next(error);
      }
}
export const DeleteCategory=async(req,res,next)=>{
    try {
        const role = req.user.role;
        const { categoryId } = req.query;
    
        if (role !== "Admin") {
          throw new AppError("You are restricted from adding categories", 403);
        }
    
        const category = await Category.findOneAndDelete({ _id: categoryId });
        if (!category) {
          throw new AppError("Category not found", 404);
        }
        res
          .status(200)
          .json({ success: true, data: `${category.name} Deleted Successfully` });
      } catch (err) {
        next(err);
      }
}
export const AddContact=async(req,res,next)=>{
    try {
        const { username, email, message } = req.body;
        if (!username || !email || !message) {
          throw new AppError("All fields are mandatory", 400);
        }
        const user = await User.find({ email });
        if (user.length === 0) {
          throw new AppError("Please login first", 403);
        }
        const contact = await Contact.create({
          name: username,
          email,
          message,
        });
        res.status(200).json({ success: true, data: contact });
      } catch (err) {
        next(err);
      }
}
export const GetContacts=async(req,res,next)=>{
    try {
        const { role } = req.user;
        if (role !== "Admin") {
          throw new AppError("You are restricted from accessing this route", 400);
        }
        const contact = await Contact.find();
        res.status(200).json({ success: true, data: contact });
      } catch (err) {
        next(err);
      }
}
export const certificate=async(req,res,next)=>{
    try {
        const user = req.user;
        const { id } = req.params;
        const course = await Course.findById(id);
        if (!course) {
          throw new AppError("Course not found", 404);
        }
        const studentIndex = course.enrolled.findIndex(
          (enroll) => String(enroll.student) === user.id
        );
        if (studentIndex === -1) {
          throw new AppError("Student not found", 404);
        }
        const marks = course.total;
        const studentMarks = course.enrolled[studentIndex].totalMarks;
        const studentPerc = marks > 0 ? (studentMarks * 100) / marks : 0;
        if (studentPerc < 75) {
          throw new AppError("You need 75% or above to get the certificate", 400);
        }
        const learner = await User.findById(user.id).select("username");
        const doc = createCertificate(learner?.username || user.username, course.title, studentPerc);
        res.attachment("certificate_" + course.id + ".pdf");
        doc.pipe(res);
        doc.end();
      } catch (err) {
        next(err);
      }
}
export const statistics=async(req,res,next)=>{
    try {
        const { role } = req.user;
        const courseId = req.query.courseId;
        if (role !== "Admin") {
          throw new AppError("You are restricted from accessing this route", 400);
        }
    
        const studentCount = await User.countDocuments({ role: "Student" });
        const instructorCount = await User.countDocuments({ role: "Instructor" });
        const courseCount = await Course.countDocuments({ approved: true });
        const course = await Course.findById(courseId);
        const purchases = await Purchase.find().populate("courseId", ["title"]);
        const paymentIds = purchases.map((purchase) => purchase.paymentId);
        const payments = await razorpay.payments.all({ count: 100 });
        let totalRevenue = 0;
    
        for (const payment of payments.items) {
          if (paymentIds.includes(payment.id) && payment.status === "captured")
            totalRevenue += payment.amount / 100;
        }
    
        res
          .status(200)
          .json({
            success: true,
            studentCount,
            instructorCount,
            courseCount,
            totalRevenue,
          });
      } catch (err) {
        next(err);
      }
}
export const studentPerformances=async(req,res,next)=>{
    try {
        const info = req.user;
        const { id } = req.params;
        const studentsPerformance = [];
        let noOfLectures;
        let noOfAssignments;
        let studentPerformance;
    
        const course = await Course.findById(id);
        if (!course) {
          throw new AppError("Course not found", 404);
        }
        if (info.role === "Student") {
          const s_id = info?.id;
          const marks = course.total;
          const studentIndex = course.enrolled.findIndex(
            (enroll) => String(enroll.student) === s_id
          );
          if (studentIndex === -1) {
            throw new AppError("Student not found", 404);
          }
          noOfLectures = course.recordings.length;
          noOfAssignments = course.assignments.length;
          const studentMarks = course.enrolled[studentIndex].totalMarks;
          studentPerformance = marks > 0 ? (studentMarks * 100) / marks : 0;
        }
        if (info.role === "Instructor") {
          const purchases = await Purchase.find({ courseId: id });
          if (!purchases) {
            throw new AppError("purchase not found", 404);
          }
    
          for (const purchase of purchases) {
            const studentId = purchase.userId;
            const student = await User.findById(studentId);
            if (!student) {
              throw new AppError("Student not found", 404);
            }
            const marks = course.total;
            const enrolledStudent = course.enrolled.find(
              (enroll) => String(enroll.student) === String(studentId)
            );
            if (!enrolledStudent) {
              throw new AppError("Student not enrolled in course", 404);
            }
            const studentMarks = enrolledStudent.totalMarks;
            const percentage = marks > 0 ? (studentMarks * 100) / marks : 0;
            studentsPerformance.push({
              profile: student.photo,
              name: student.username,
              email: student.email,
              joined: purchase.createdAt,
              percentage,
            });
          }
        }
        res
          .status(200).json({
            success: true,
            noOfAssignments,
            noOfLectures,
            studentPerformance,
            studentsPerformance,
          });
      } catch (err) {
        next(err);
      }
}
