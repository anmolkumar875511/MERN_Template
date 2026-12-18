import ApiError from '../utils/apiError.utils.js';

function validate(dtoSchema) {
    return (req, res, next) => {
        const { error, value } = dtoSchema.validate(req.body, {
            abortEarly: false,
            stripUnknown: true,
        });

        if (error) {
            const errors = error.details.map((d) => d.message);
            throw ApiError.badRequest(errors.join('; '));
        }
        req.body = value;
        next();
    };
}

export default validate;
