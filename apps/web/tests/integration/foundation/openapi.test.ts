import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { serializeOpenApiDocument } from '@jstalk/contract';
import { describe, expect, it } from 'vitest';
import { request } from '../../helpers';

const committedPath = fileURLToPath(new URL('../../../../../openapi.json', import.meta.url));

describe('openapi.json', () => {
  it('AC14 · the committed file matches the registry (no drift)', () => {
    expect(readFileSync(committedPath, 'utf8')).toBe(serializeOpenApiDocument());
  });

  it('AC15 · GET /api/openapi.json is public and equals the committed document', async () => {
    const response = await request('GET', '/api/openapi.json');
    expect(response.status).toBe(200);
    const served = await response.json();
    expect(served).toEqual(JSON.parse(readFileSync(committedPath, 'utf8')));
    expect(served.openapi).toMatch(/^3\.1/);

    const operations = Object.entries(served.paths).flatMap(([path, item]) =>
      Object.entries(item as Record<string, { security: unknown; responses: object }>).map(
        ([method, op]) => ({ method, path, op }),
      ),
    );
    expect(operations).toHaveLength(15);
    for (const { op, path } of operations) {
      const feed = path === '/api/v1/calls' || path === '/api/v1/operators';
      expect(op.security).toEqual(
        feed ? [{ sessionCookie: [] }, { apiKey: [] }] : [{ sessionCookie: [] }],
      );
      expect(Object.keys(op.responses)).not.toContain('501');
    }
    const codes = served.components.schemas.ErrorResponse.properties.error.properties.code.enum;
    expect(codes).toContain('unauthenticated');
    expect(codes).not.toContain('not_implemented');
    expect(JSON.stringify(served)).not.toContain('not_implemented');
    expect(served.components.securitySchemes.sessionCookie).toMatchObject({
      type: 'apiKey',
      in: 'cookie',
    });
    expect(served.components.securitySchemes.apiKey).toMatchObject({
      type: 'apiKey',
      in: 'header',
    });
  });

  it('serves the Swagger UI page and its assets without auth', async () => {
    const page = await request('GET', '/api/docs');
    expect(page.status).toBe(200);
    expect(await page.text()).toContain('/api/openapi.json');
    const js = await request('GET', '/api/docs/assets/swagger-ui-bundle.js');
    expect(js.status).toBe(200);
    expect(js.headers.get('content-type')).toContain('javascript');
    expect((await request('GET', '/api/docs/assets/other.js')).status).toBe(404);
  });
});
