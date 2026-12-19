import ApiError from '../utils/apiError.utils.js';

function validate(schema, source = 'body') {
    return (req, _res, next) => {
        const { error, value } = schema.validate(req[source], {
            abortEarly: false,
            stripUnknown: true,
            errors: { wrap: { label: false } },
        });

        if (error) {
            const errors = error.details.map((d) => ({
                field: d.path.join('.'),
                message: d.message,
            }));
            throw ApiError.badRequest('Validation failed', errors);
        }

        if (source === 'query') {
            req.validatedQuery = value;
        } else {
            req[source] = value;
        }
        next();
    };
}

export default validate;
