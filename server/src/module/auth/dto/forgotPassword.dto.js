import Joi from 'joi';

const forgotPasswordSchema = Joi.object({
    email: Joi.string().email().min(5).max(322).lowercase(),
});

export default forgotPasswordSchema;
