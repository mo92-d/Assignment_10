import { Router } from 'express'
import {login,  signup } from './auth.service.js';
import { successResponse } from '../../common/utils/index.js';
const router = Router(); 

router.post("/signup", async (req, res, next) => {
    const result = await signup(req.body)
    const message ="Registration successful. Please verify your email using OTP"
    return successResponse({res,message:message,status:201,data:result})
})

router.post("/login", async (req, res, next) => {
    const result = await login(req.body)
    return successResponse({res,data:result})
})

export default router