import userModel from "../models/userModel.js"
import jwt from 'jsonwebtoken'

async function ensureAuthenticated(req,res,next){
    try {
        const accessToken=req.headers.authorization

        if(!accessToken){
            res.status(401).json({message:"Access token not found"})
        }
        const decodedToken = jwt.verify(accessToken,process.env.JWT_SECRET)
        req.user={id:decodedToken.userId,role:decodedToken.role}
        next()
    } catch (error) {
        if(error instanceof jwt.TokenExpiredError){
            return res.status(401).json({message:'Access token expired', code:'AccessTokenExpired'})
        }
        else if(error instanceof jwt.JsonWebTokenError){
            return res.status(401).json({message:'Invalid access token', code:'InvalidAccessToken'})
        }
        else{
            return res.status(500).json({message:error.message})
        }
    }
}

function authorize(roles = []) {
    return async function (req, res, next) {
        const user = await userModel.findOne({ _id: req.user.id })

        if (!user || !roles.includes(user.role)) {
            return res.status(403).json({ message: 'Access denied' })
        }

        next()
    }
}

export {ensureAuthenticated,authorize}