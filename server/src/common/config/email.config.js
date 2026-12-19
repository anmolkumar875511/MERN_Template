import nodemailer from 'nodemailer';
import ApiError from '../utils/apiError.utils.js';
import { EMAIL_SENDER, EMAIL_SENDER_ADDRESS } from './constants.config.js';

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

async function sendVerificationEmail(to, token) {
    try {
        await transporter.sendMail({
            from: `"${EMAIL_SENDER}", ${EMAIL_SENDER_ADDRESS} `,
            to: `${to}`,
            subject: 'Verification Email',
            text: `Verification token: ${token}`,
            html: `<b>Verification token: ${token}</b>`,
        });
    } catch (err) {
        throw ApiError.serverError('Email not sent');
    }
}

async function sendResetPasswordEmail(to, token) {
    try {
        await transporter.sendMail({
            from: `"${EMAIL_SENDER}", ${EMAIL_SENDER_ADDRESS} `,
            to: `${to}`,
            subject: 'Reset Password Email',
            text: `Reset Password token: ${token}`,
            html: `<b>Reset Password token: ${token}</b>`,
        });
    } catch (err) {
        throw ApiError.serverError('Email not sent');
    }
}

export { sendVerificationEmail, sendResetPasswordEmail };
