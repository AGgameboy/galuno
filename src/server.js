import { createServer } from 'node:http';

export function createAppServer() {
  return createServer((request, response) => {
    const path = request.url.split('?')[0];

    if (path !== '/health') {
      response.writeHead(404, { 'Content-Type': 'application/json' });
      response.end(JSON.stringify({ error: 'not_found' }));
      return;
    }

    if (request.method !== 'GET') {
      response.writeHead(405, {
        Allow: 'GET',
        'Content-Type': 'application/json',
      });
      response.end(JSON.stringify({ error: 'method_not_allowed' }));
      return;
    }

    response.writeHead(200, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify({ status: 'ok' }));
  });
}
