export function GET() {
  const version = process.env.DEPLOY_VERSION || '1';
  const sha = process.env.DEPLOY_SHA || 'dev';
  const time = process.env.DEPLOY_TIME || '';
  return new Response(`ver ${version} (${sha}) - ${time}\n`, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
