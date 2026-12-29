import { Router } from "express";
import {DeleteQuiz, DisplayQuiz, GetAllSubmissions, GetSubmissions, SubmitQuiz, createQuiz, fetchQuestions} from '../Controllers/QuizController.js'
import { verifyToken, courseAccess } from "../Middleware/authMid.js";
import { uploadImageVideo,uploadDocument } from "../Middleware/multer.js";

const router=Router()

router.post('/AddQuizz/:id',verifyToken,courseAccess("Instructor"), uploadDocument.single("excel"),createQuiz)
        .post('/AnswerSubmit/:id',verifyToken,courseAccess("Student"),SubmitQuiz)

router.get('/DisplayQuizz/:id',verifyToken,courseAccess("Instructor", "Student"),DisplayQuiz)
        .get('/getQuiz/:id',verifyToken,courseAccess("Instructor", "Student"),fetchQuestions)
        .get('/getQuizSubmission/:id',verifyToken,courseAccess("Student"),GetSubmissions)
        .get('/getAllSubmissions/:id',verifyToken,courseAccess("Instructor"),GetAllSubmissions)
        
router.delete('/deleteQuiz/:id',verifyToken,courseAccess("Instructor"),DeleteQuiz)

export default router