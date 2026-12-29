import { Router } from 'express';
import { verifyToken, allow } from "../Middleware/authMid.js";
import {fetchMyOrders, createPayment, validatePayment, fetchOrders, getOrderDetails}from '../Controllers/PaymentController.js'

const router = Router();

router.post('/order/:id',verifyToken,allow("Student"),createPayment)
        .post('/order/validate/:id',verifyToken,allow("Student"),validatePayment)

router.get('/myOrders', verifyToken, allow("Student"), fetchMyOrders)
router.get('/getOrders',verifyToken,allow("Admin"),fetchOrders)
        .get('/getInvoice',verifyToken,getOrderDetails)

export default router