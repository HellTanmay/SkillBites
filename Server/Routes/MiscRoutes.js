import { Router } from "express";
import { AddContact, CreateCategory, DeleteCategory, GetCategories, GetContacts, certificate, statistics, studentPerformances } from '../Controllers/MiscController.js'
import { verifyToken, allow, courseAccess } from "../Middleware/authMid.js";

const router=Router()

router.post('/addCategories',verifyToken,allow("Admin"),CreateCategory)
        .post('/contact',AddContact)
        .post('/certificate/:id',verifyToken,allow("Student"),certificate)

router.get('/getCategories',verifyToken,GetCategories)
        .get('/getContacts',verifyToken,allow("Admin"),GetContacts)
        .get('/stats',verifyToken,allow("Admin"),statistics)
        .get('/performanceStats/:id',verifyToken,courseAccess("Instructor", "Student"),studentPerformances)

router.delete('/deleteCategory',verifyToken,allow("Admin"),DeleteCategory)

export default router