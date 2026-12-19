import Joi from 'joi';

const loginSchema = Joi.object({
    email: Joi.string().email().min(5).max(322).lowercase(),
    password: Joi.string()
        .min(8)
        .max(66)
        .required()
        .message('Pasword should be 8-66 characters long'),
});

export default loginSchema;
