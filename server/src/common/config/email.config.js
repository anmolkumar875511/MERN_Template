import nodemailer from "nodemailer";
import ApiError from "../utils/apiError.utils.js";

const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

async function sendMail(message) {
    try {
        await transporter.sendMail(message);
    } catch (err) {
        throw ApiError.serverError('Email not sent')
    }
};

export default sendMail;
