import mongoose from 'mongoose'

const userSchema = mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name required']
    },
    email:{
        type: String,
        required: [true,'Email required'],
        unique: true
    },
    role:{
        type: String,
        enum: ['admin', 'user'], 
        default: 'user'
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters long'],
  }
})

const userModel = mongoose.model('user', userSchema)
export default userModel