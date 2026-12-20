import Joi from 'joi';

const name = (label) => Joi.string().trim().min(2).max(50).label(label);
const email = Joi.string()
    .trim()
    .lowercase()
    .email()
    .max(322)
    .required()
    .label('Email');
const password = Joi.string().min(8).max(64).required().label('Password');

const registerSchema = Joi.object({
    fName: name('First name').required(),
    lName: name('Last name'),
    email,
    password,
});

const loginSchema = Joi.object({
    email,
    password: Joi.string().max(64).required().label('Password'),
});

const emailOnlySchema = Joi.object({ email });

const resetPasswordSchema = Joi.object({ password });

const tokenParamSchema = Joi.object({
    token: Joi.string().hex().length(64).required().label('Token'),
});

export {
    registerSchema,
    loginSchema,
    emailOnlySchema,
    resetPasswordSchema,
    tokenParamSchema,
};
