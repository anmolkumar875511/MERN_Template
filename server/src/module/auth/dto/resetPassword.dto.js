import Joi from 'joi';

const resetPasswordSchema = Joi.object({
    password: Joi.string()
        .min(8)
        .max(66)
        .required()
        .message('Pasword should be 8-66 characters long'),
});

export default resetPasswordSchema;
