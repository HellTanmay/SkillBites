import { Router } from "express";
import { createAssignments, createLecture, deleteAssignments, deleteLecture, fetchAssignments, fetchLectures, fetchSubmissions, getCourseContent, submitAssignments, updateLecture, updateSubmissions } from '../Controllers/CourseContentController.js'
import { verifyToken, courseAccess } from "../Middleware/authMid.js";
import { uploadImageVideo,uploadDocument } from "../Middleware/multer.js";

const router=Router()

router.post('/addLecture/:id',verifyToken,courseAccess("Instructor"),uploadImageVideo.single('video'),createLecture)
        .post('/addAssignments/:id',verifyToken,courseAccess("Instructor"),uploadDocument.single('pdf'),createAssignments)
        .post('/submitAssign/:id',verifyToken,courseAccess("Student"),uploadDocument.single('submit'),submitAssignments)

router.get('/getLectures/:id',verifyToken,courseAccess("Instructor", "Student"),fetchLectures)
        .get('/getAssignments/:id',verifyToken,courseAccess("Instructor", "Student"),fetchAssignments)
        .get('/assignments/:id',verifyToken,courseAccess("Instructor"),fetchSubmissions)
        .get('/courseContents/:id',verifyToken,getCourseContent)

router.patch('/updateLecture/:id',verifyToken,courseAccess("Student"),updateLecture)

router.put('/UpdateSubmission/:id',verifyToken,courseAccess("Instructor"),updateSubmissions)

router.delete('/deleteLecture/:id',verifyToken,courseAccess("Instructor"),deleteLecture)
        .delete('/deleteAssignment/:id',verifyToken,courseAccess("Instructor"),deleteAssignments)
export default router