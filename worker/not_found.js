// A missing page used to answer 404 with zero bytes: a blank screen, silent for a screen reader.
// It lives in the worker, not in public/, because it is not a content page (test_web.py caps those at 12).
const PAGE = `<!doctype html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex">
<title>Page not found · PreceptorOS</title>
<style>
:root{color-scheme:light dark}
body{font:1.125rem/1.6 system-ui,sans-serif;max-width:40rem;margin:auto;padding:1.5rem;background:Canvas;color:CanvasText}
nav{display:grid;gap:.75rem;margin-top:1.5rem}
a{display:flex;align-items:center;min-height:2.75rem;padding:.5rem 1rem;border:2px solid currentColor;border-radius:.75rem}
a:focus-visible{outline:3px solid Highlight;outline-offset:3px}
</style>
</head>
<body>
<main>
<h1>There is no page here</h1>
<p>The address may have changed, or the page was retired. Nothing on your device was changed.</p>
<nav aria-label="Where to go next">
<a href="/">Go to the PreceptorOS home page</a>
<a href="/business/">See our services</a>
</nav>
</main>
</body>
</html>
`;

// Only a person opening a page gets the page. A missing script, image or JSON keeps its plain 404,
// so code never receives HTML in place of a file.
export function withNotFoundPage(request, res) {
  if (res.status !== 404 || (request.method !== 'GET' && request.method !== 'HEAD')) return res;
  if (!(request.headers.get('accept') || '').includes('text/html')) return res;
  return new Response(request.method === 'HEAD' ? null : PAGE, {
    status: 404,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });
}
