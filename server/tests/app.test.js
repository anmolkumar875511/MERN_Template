import request from 'supertest';
import { describe, it, expect } from 'vitest';
import app from '../src/app.js';
import {
    registerSchema,
    loginSchema,
    tokenParamSchema,
} from '../src/module/auth/auth.dto.js';

const API = '/api/v1';

describe('infrastructure', () => {
    it('GET /health returns 200', async () => {
        const res = await request(app).get(`${API}/health`);
        expect(res.status).toBe(200);
        expect(res.body.status).toBe('ok');
    });

    it('GET /health/ready returns 503 when the DB is not connected', async () => {
        const res = await request(app).get(`${API}/health/ready`);
        expect(res.status).toBe(503);
    });

    it('returns a JSON 404 for unknown routes', async () => {
        const res = await request(app).get(`${API}/nope`);
        expect(res.status).toBe(404);
        expect(res.body.success).toBe(false);
    });

    it('returns 400 for malformed JSON', async () => {
        const res = await request(app)
            .post(`${API}/auth/login`)
            .set('Content-Type', 'application/json')
            .send('{bad json');
        expect(res.status).toBe(400);
    });

    it('sets security headers', async () => {
        const res = await request(app).get(`${API}/health`);
        expect(res.headers['x-powered-by']).toBeUndefined();
        expect(res.headers['x-content-type-options']).toBe('nosniff');
    });
});

describe('auth routes (no DB needed)', () => {
    it('rejects an invalid registration body with field errors', async () => {
        const res = await request(app)
            .post(`${API}/auth/register`)
            .send({ fName: 'A', email: 'not-an-email', password: '123' });
        expect(res.status).toBe(400);
        expect(res.body.errors.map((e) => e.field)).toEqual(
            expect.arrayContaining(['fName', 'email', 'password'])
        );
    });

    it('rejects NoSQL-injection style payloads', async () => {
        const res = await request(app)
            .post(`${API}/auth/login`)
            .send({ email: { $gt: '' }, password: { $gt: '' } });
        expect(res.status).toBe(400);
    });

    it('requires a bearer token for /auth/me', async () => {
        const res = await request(app).get(`${API}/auth/me`);
        expect(res.status).toBe(401);
    });

    it('rejects a garbage bearer token', async () => {
        const res = await request(app)
            .get(`${API}/auth/me`)
            .set('Authorization', 'Bearer abc.def.ghi');
        expect(res.status).toBe(401);
    });

    it('rejects a refresh request without a cookie', async () => {
        const res = await request(app).post(`${API}/auth/refresh`);
        expect(res.status).toBe(401);
    });

    it('rejects a malformed verification token', async () => {
        const res = await request(app).post(`${API}/auth/verify-email/short`);
        expect(res.status).toBe(400);
    });
});

describe('DTOs', () => {
    it('strips `role` so clients cannot self-assign admin', () => {
        const { value, error } = registerSchema.validate(
            {
                fName: 'Anmol',
                email: ' A@B.com ',
                password: 'password123',
                role: 'admin',
            },
            { stripUnknown: true }
        );
        expect(error).toBeUndefined();
        expect(value.role).toBeUndefined();
        expect(value.email).toBe('a@b.com');
    });

    it('requires email on login', () => {
        expect(
            loginSchema.validate({ password: 'password123' }).error
        ).toBeDefined();
    });

    it('accepts a 64-char hex token', () => {
        expect(
            tokenParamSchema.validate({ token: 'a'.repeat(64) }).error
        ).toBeUndefined();
    });
});
