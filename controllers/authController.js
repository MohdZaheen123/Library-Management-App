import bcrypt from 'bcrypt'
import userModel from '../models/userModel.js'
import jwt from 'jsonwebtoken'
import refreshTokenModel from '../models/refreshTokenModel.js'

async function register(req,res){
    try {

        const {name,email,password} = req.body
        const role= req.body.role||'user'
        const hashed_pass= await bcrypt.hash(password,10)
        const newUser = await new userModel({name,email,password:hashed_pass,role})
        await newUser.save()
        res.status(201).json({message:'User registered sucessfully'})

    } catch (error) {
        res.status(500).json({message:error.message})
    }
}

async function login(req,res){
    try {
        const user = req.user
        const accessToken = jwt.sign({userId:user.id,role:user.role},process.env.JWT_SECRET,{subject:'accessApi',expiresIn:'1h'})
        const refreshToken = jwt.sign({userId:user.id,role:user.role},process.env.REFRESH_SECRET,{subject:'accessApi',expiresIn:'1w'})

        const user_refresh_token= await refreshTokenModel({userId:user.id,refreshToken});
        await user_refresh_token.save()

        return res.status(200).json({
            message:'user logged in successfully',
            id:user._id,
            name:user.name,
            email:user.email,
            accessToken,
            refreshToken
        })
    } catch (error) {
        res.status(500).json({message:error.message})   
    }
}

async function logout(req,res){
    try {
        const {id,role}= req.user;
        await refreshTokenModel.deleteMany({_id:id});
        return res.status(200).json({message:'Logout successfull'})
    } catch (error) {
        return res.status(500).json({message:error.message})
    }
}

async function generateAccessToken(req,res){
    try {
        const {refreshToken} =req.body
        if(!refreshToken){
            return res.status(401).json({message:'Refresh token not found'})
        }
        const decodedToken = jwt.verify(refreshToken,process.env.REFRESH_SECRET)
        const user_token = await refreshTokenModel.findOne({userId:decodedToken.userId,refreshToken})

        if(!user_token){
            return res.status(401).json({message:'Refresh token invalid or expired'})
        }
        await refreshTokenModel.findOneAndDelete({userId:decodedToken.userId});

        const new_accessToken = jwt.sign({userId:decodedToken.userId,role:decodedToken.role},process.env.JWT_SECRET,{subject:'accessApi',expiresIn:'1h'})
        const new_refreshToken = jwt.sign({userId:decodedToken.userId,role:decodedToken.role},process.env.REFRESH_SECRET,{subject:'accessApi',expiresIn:'1w'})

        const new_user_token = refreshTokenModel({userId:decodedToken.userId,refreshToken:new_refreshToken});
        new_user_token.save()

        return res.status(200).json({
            accessToken:new_accessToken,
            refreshToken:new_refreshToken
        })
    } catch (error) {
        if(error instanceof jwt.TokenExpiredError || error instanceof jwt.JsonWebTokenError){
            return res.status(401).json({message:'Refresh token invalid or expired'})
        }

        return res.status(500).json({message:error.message})
    }
}

export {register,login,generateAccessToken,logout}