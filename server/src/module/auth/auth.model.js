import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import {
    ROLES,
    ALL_ROLES,
    BCRYPT_SALT_ROUNDS,
} from '../../common/config/constants.config.js';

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
            unique: true,
            lowercase: true,
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: 8,
            select: false,
        },
        role: {
            type: String,
            enum: ALL_ROLES,
            default: ROLES.USER,
        },
        isVerified: { type: Boolean, default: false },
        verificationToken: {
            type: String,
            select: false,
            index: { sparse: true },
        },
        verificationTokenExpires: { type: Date, select: false },
        refreshToken: { type: String, select: false },
        resetPasswordToken: {
            type: String,
            select: false,
            index: { sparse: true },
        },
        resetPasswordTokenExpires: { type: Date, select: false },
    },
    {
        timestamps: true,
        toJSON: {
            transform(_doc, ret) {
                ret.id = ret._id;
                delete ret._id;
                delete ret.__v;
                delete ret.password;
                delete ret.verificationToken;
                delete ret.verificationTokenExpires;
                delete ret.refreshToken;
                delete ret.resetPasswordToken;
                delete ret.resetPasswordTokenExpires;
                return ret;
            },
        },
    }
);

userSchema.pre('save', async function () {
    if (!this.isModified('password')) return;
    this.password = await bcrypt.hash(this.password, BCRYPT_SALT_ROUNDS);
});

userSchema.methods.comparePassword = function (password) {
    return bcrypt.compare(password, this.password);
};

export default mongoose.model('User', userSchema);
