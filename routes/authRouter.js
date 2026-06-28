import express from 'express'
import {register,login,generateAccessToken,logout} from '../controllers/authController.js'
import {regMiddleware,loginMiddleware} from '../middleware/authMiddleware.js';
import { ensureAuthenticated } from '../middleware/roleMiddleware.js';

const authRouter = express.Router();

authRouter.post('/register',regMiddleware,register)
authRouter.post('/login',loginMiddleware,login)
authRouter.post('/get_access_token',generateAccessToken)
authRouter.get('/logout',ensureAuthenticated,logout)

authRouter.get('/getuser',ensureAuthenticated,(req,res)=>{
    const user=req.user
    return res.status(200).json(user)
})

export default authRouter