import Joi from 'joi';
import { ALL_ROLES } from '../../../common/config/constants.config.js';

const registerSchema = Joi.object({
    fName: Joi.string()
        .trim()
        .min(2)
        .max(50)
        .required()
        .message('First name should be 2-50 characters long'),
    lName: Joi.string()
        .trim()
        .min(2)
        .max(50)
        .message('Last name shoulb be 2-50 characters long'),
    email: Joi.string().email().min(5).max(322).lowercase(),
    password: Joi.string()
        .min(8)
        .max(66)
        .required()
        .message('Pasword should be 8-66 characters long'),
    role: Joi.string().valid(ALL_ROLES).default(ALL_ROLES[0]),
});

const loginSchema = Joi.object({
    email: Joi.string().email().min(5).max(322).lowercase(),
    password: Joi.string()
        .min(8)
        .max(66)
        .required()
        .message('Pasword should be 8-66 characters long'),
});

const forgotPasswordSchema = Joi.object({
    email: Joi.string().email().min(5).max(322).lowercase(),
});

const resetPasswordSchema = Joi.object({
    password: Joi.string()
        .min(8)
        .max(66)
        .required()
        .message('Pasword should be 8-66 characters long'),
});

export {
    registerSchema,
    loginSchema,
    forgotPasswordSchema,
    resetPasswordSchema,
};
