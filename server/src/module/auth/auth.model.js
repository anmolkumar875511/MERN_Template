import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ALL_ROLES } from '../../common/config/constants.config.js';

const userSchema = new mongoose.Schema(
    {
        fName: {
            type: String,
            trim: true,
            required: [true, 'First name is required'],
            minlength: 2,
            maxlength: 50,
        },
        lName: {
            type: String,
            trim: true,
            minlength: 2,
            maxlength: 50,
        },
        email: {
            type: String,
            trim: true,
            required: [true, 'Email is required'],
            minlength: 5,
            maxlength: 322,
            unique: [true, 'Email must be unique'],
            lowercase: true,
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: 8,
            maxlength: 66,
            select: false,
        },
        role: {
            type: String,
            enum: ALL_ROLES,
            default: ALL_ROLES[0],
        },
        isVerified: { type: Boolean, default: false, select: false },
        verificationToken: { type: String, select: false },
        refreshToken: { type: String, select: false },
        resetPasswordToken: { type: String, select: false },
        resetPasswordTokenExpires: { type: Date, select: false },
    },
    {
        timestamps: true,
    }
);

userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

userSchema.methods.comparePassword = function (password) {
    return bcrypt.compare(password, this.password);
};

export default mongoose.model('User', userSchema);
