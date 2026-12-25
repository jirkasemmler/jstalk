export const dynamic = 'force-dynamic';

const PAGE = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>JSTalk API</title>
    <link rel="stylesheet" href="/api/docs/assets/swagger-ui.css" />
  </head>
  <body>
    <p style="margin: 1rem; text-align: right; font-family: sans-serif">
      <a href="/api/docs/ui">Design system showcase</a>
    </p>
    <div id="swagger-ui"></div>
    <script src="/api/docs/assets/swagger-ui-bundle.js"></script>
    <script>
      window.ui = SwaggerUIBundle({
        url: '/api/openapi.json',
        dom_id: '#swagger-ui',
        withCredentials: true,
      });
    </script>
  </body>
</html>
`;

/** Swagger UI as one HTML page. Public (Q10). */
export function GET() {
  return new Response(PAGE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
