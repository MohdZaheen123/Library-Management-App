import userModel from "../models/userModel.js"
import validator from 'validator'
import bcrypt from 'bcrypt'

async function regMiddleware(req,res,next){
    const {name,email,password} = req.body;
    if(!name || !email || !password){
        return res.status(422).json({message:'Please fill in all required fields (name, email, password)'})
    }
    
    if (!validator.isEmail(email)) {
        return res.status(422).json({ message: 'Please provide a valid email address' });
    }
    
    if (!validator.isLength(password, { min: 6 })) {
        return res.status(422).json({ message: 'Password must be at least 6 characters long' });
    }

    if(await userModel.findOne({email})){
        return res.status(409).json({message:'Email already exists'})
    }

    next()
}

async function loginMiddleware(req,res,next){
    const{email,password}=req.body
    if(!email || !password){
        return res.status(422).json({message:'Please fill in all required fields (name,email,password'})
    }
    
    const user = await userModel.findOne({email});
    if(!user){
        return res.status(401).json({message:'Email or password is wrong'})
    }
    const passMatch = await bcrypt.compare(password,user.password)
    if(!passMatch){
        return res.status(401).json({message:'Email or password is wrong'})
    }

    req.user={id:user._id,role:user.role}
    next()
}

export {regMiddleware,loginMiddleware}