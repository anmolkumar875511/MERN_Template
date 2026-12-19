import dotenv from 'dotenv';
import Joi from 'joi';

dotenv.config({ quiet: true });

const durationRegex = /^\d+[smhd]$/;

const schema = Joi.object({
    NODE_ENV: Joi.string()
        .valid('development', 'test', 'production')
        .default('development'),
    PORT: Joi.number().port().default(5000),
    LOG_LEVEL: Joi.string()
        .valid('fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent')
        .default('info'),
    TRUST_PROXY: Joi.number().integer().min(0).default(0),

    MONGODB_URI: Joi.string()
        .pattern(/^mongodb(\+srv)?:\/\//)
        .required(),
    DB_NAME: Joi.string().default('mern_template'),

    CLIENT_URL: Joi.string().uri().default('http://localhost:5173'),
    COOKIE_SAME_SITE: Joi.string()
        .valid('strict', 'lax', 'none')
        .default('lax'),

    JWT_ACCESS_SECRET: Joi.string().min(32).required(),
    JWT_ACCESS_EXPIRES_IN: Joi.string().pattern(durationRegex).default('15m'),
    JWT_REFRESH_SECRET: Joi.string().min(32).required(),
    JWT_REFRESH_EXPIRES_IN: Joi.string().pattern(durationRegex).default('7d'),

    EMAIL_HOST: Joi.string().required(),
    EMAIL_PORT: Joi.number().port().default(587),
    EMAIL_USER: Joi.string().required(),
    EMAIL_PASS: Joi.string().required(),
    EMAIL_SENDER_NAME: Joi.string().default('MERN Template'),
    EMAIL_SENDER_ADDRESS: Joi.string().email(),
})
    .custom((value, helpers) => {
        if (value.JWT_ACCESS_SECRET === value.JWT_REFRESH_SECRET) {
            return helpers.message(
                'JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different'
            );
        }
        return value;
    })
    .unknown(true);

const { error, value } = schema.validate(process.env, {
    abortEarly: false,
    stripUnknown: false,
});

if (error) {
    const details = error.details.map((d) => `  - ${d.message}`).join('\n');
    throw new Error(`Invalid environment configuration:\n${details}`);
}

const env = Object.freeze({
    ...value,
    EMAIL_SENDER_ADDRESS: value.EMAIL_SENDER_ADDRESS ?? value.EMAIL_USER,
    isProd: value.NODE_ENV === 'production',
    isDev: value.NODE_ENV === 'development',
    isTest: value.NODE_ENV === 'test',
});

export default env;
