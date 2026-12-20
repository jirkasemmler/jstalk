import { generateOpenApiDocument } from '@jstalk/contract';

export const dynamic = 'force-dynamic';

/** The OpenAPI document, built from the registry at runtime. Public (Q10). */
export function GET() {
  return Response.json(generateOpenApiDocument());
}
