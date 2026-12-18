import Joi from 'joi';
import { ALL_ROLES } from '../../../common/config/constants.config.js';

const registerSchema = Joi.object({
    fName: Joi.string()
        .trim()
        .min(2)
        .max(20)
        .required()
        .message('First name should be 2-20 characters long'),
    lName: Joi.string()
        .trim()
        .min(2)
        .max(20)
        .message('Last name shoulb be 2-20 characters long'),
    email: Joi.string().email().min(5).max(25).lowercase(),
    password: Joi.string()
        .min(8)
        .max(32)
        .required()
        .message('Pasword should be 8-32 characters long'),
    role: Joi.string().valid(ALL_ROLES).default(ALL_ROLES[0]),
});

export default registerSchema;
