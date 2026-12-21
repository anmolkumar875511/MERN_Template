import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        environment: 'node',
        include: ['tests/**/*.test.js'],
        env: {
            NODE_ENV: 'test',
            MONGODB_URI: 'mongodb://127.0.0.1:27017',
            JWT_ACCESS_SECRET: 'test_access_secret_test_access_secret',
            JWT_REFRESH_SECRET: 'test_refresh_secret_test_refresh_secret',
            EMAIL_HOST: 'localhost',
            EMAIL_USER: 'test@example.com',
            EMAIL_PASS: 'test',
        },
    },
});
