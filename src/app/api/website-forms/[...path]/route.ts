import { NextRequest, NextResponse } from 'next/server';

const FORMS_API_BASE = 'https://www.ciopowerlist.com/api/v1/website/forms';
const PROXY_PREFIX = '/api/website-forms';

export const dynamic = 'force-dynamic';

async function proxyRequest(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const upstreamPath = requestUrl.pathname.slice(PROXY_PREFIX.length);
  const upstreamUrl = `${FORMS_API_BASE}${upstreamPath}${requestUrl.search}`;
  const headers = new Headers(request.headers);
  headers.delete('host');
  headers.delete('connection');
  headers.delete('content-length');
  headers.set('accept-encoding', 'identity');

  const init: RequestInit = {
    method: request.method,
    headers,
    redirect: 'manual',
  };

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    init.body = await request.arrayBuffer();
  }

  let response: Response;

  try {
    response = await fetch(upstreamUrl, init);
  } catch {
    return NextResponse.json(
      { message: 'Unable to reach the website forms API. Please try again later.' },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers(response.headers);
  responseHeaders.delete('content-encoding');
  responseHeaders.delete('content-length');
  responseHeaders.delete('transfer-encoding');

  return new NextResponse(response.body, {
    status: response.status,
    headers: responseHeaders,
  });
}

export async function GET(request: NextRequest) {
  return proxyRequest(request);
}

export async function POST(request: NextRequest) {
  return proxyRequest(request);
}

export async function PUT(request: NextRequest) {
  return proxyRequest(request);
}

export async function PATCH(request: NextRequest) {
  return proxyRequest(request);
}

export async function DELETE(request: NextRequest) {
  return proxyRequest(request);
}
