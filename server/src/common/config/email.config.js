import nodemailer from 'nodemailer';
import ApiError from '../utils/apiError.utils.js';
import env from './env.config.js';
import logger from './logger.config.js';

const transporter = nodemailer.createTransport({
    host: env.EMAIL_HOST,
    port: env.EMAIL_PORT,
    secure: env.EMAIL_PORT === 465,
    auth: { user: env.EMAIL_USER, pass: env.EMAIL_PASS },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
});

async function sendEmail({ to, subject, text, html }) {
    try {
        await transporter.sendMail({
            from: {
                name: env.EMAIL_SENDER_NAME,
                address: env.EMAIL_SENDER_ADDRESS,
            },
            to,
            subject,
            text,
            html,
        });
    } catch (err) {
        logger.error({ err, to, subject }, 'Failed to send email');
        throw ApiError.serverError('Email could not be sent');
    }
}

function sendVerificationEmail(to, token) {
    const link = `${env.CLIENT_URL}/verify-email/${token}`;
    return sendEmail({
        to,
        subject: 'Verify your email address',
        text: `Verify your email by opening this link (valid for 24 hours): ${link}`,
        html: `<p>Verify your email by clicking the link below (valid for 24 hours):</p><p><a href="${link}">Verify email</a></p>`,
    });
}

function sendResetPasswordEmail(to, token) {
    const link = `${env.CLIENT_URL}/reset-password/${token}`;
    return sendEmail({
        to,
        subject: 'Reset your password',
        text: `Reset your password using this link (valid for 10 minutes): ${link}\nIf you did not request this, ignore this email.`,
        html: `<p>Reset your password using the link below (valid for 10 minutes):</p><p><a href="${link}">Reset password</a></p><p>If you did not request this, you can ignore this email.</p>`,
    });
}

export { sendVerificationEmail, sendResetPasswordEmail };
