import mongoose from 'mongoose';

const refreshTokenSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', 
        required: true
    },
    refreshToken: {
        type: String,
        required: true,
        unique: true
    }
});

refreshTokenSchema.index({ token: 1 });

const refreshTokenModel = mongoose.model('RefreshToken', refreshTokenSchema);
export default refreshTokenModel;
