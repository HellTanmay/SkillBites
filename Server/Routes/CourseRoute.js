import { Router } from "express";
import {approveCourse, createCourse, deleteCourse, fetchAllCourses, fetchCourseById, fetchMyCourse} from '../Controllers/CourseController.js'
import { verifyToken, allow } from "../Middleware/authMid.js";
import { uploadImageVideo } from "../Middleware/multer.js";

const router=Router()
router.post('/createCourse',verifyToken,allow("Instructor"),uploadImageVideo.single("file"), createCourse)

router.get('/fetchCourses',verifyToken,fetchAllCourses)
        .get('/course/:id',verifyToken,fetchCourseById)
        .get('/myCourse',verifyToken,fetchMyCourse)

router.put('/admin/course',verifyToken,allow("Admin"),approveCourse)

router.delete('/deleteCourse',verifyToken,deleteCourse)
export default router