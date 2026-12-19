const API_PREFIX = '/api/v1';

const ROLES = Object.freeze({
    USER: 'user',
    ADMIN: 'admin',
});
const ALL_ROLES = Object.values(ROLES);

const BCRYPT_SALT_ROUNDS = 12;

const RESET_PASSWORD_TIME = 10;
const VERIFICATION_TOKEN_TIME = 24 * 60;

export {
    API_PREFIX,
    ROLES,
    ALL_ROLES,
    BCRYPT_SALT_ROUNDS,
    RESET_PASSWORD_TIME,
    VERIFICATION_TOKEN_TIME,
};
