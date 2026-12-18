import Joi from 'joi';

const loginSchema = Joi.object({
    email: Joi.string().email().min(5).max(25).lowercase(),
    password: Joi.string()
        .min(8)
        .max(32)
        .required()
        .message('Pasword should be 8-32 characters long'),
});

export default loginSchema;
