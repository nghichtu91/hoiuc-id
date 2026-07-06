import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { withAuth } from 'next-auth/middleware';

const BLOCKED_AGENTS = [
  'curl',
  'wget',
  'python',
  'requests',
  'bot',
  'scan',
  'crawler',
];

const MAX_BODY_SIZE = 1024 * 50;
const BLOCKED_PATTERNS = [
  ';',
  '&&',
  '|',
  '$(',
  '`',
  'wget',
  'curl',
  'chmod',
  'bash',
];
const PROTECTED_API = ['/api/accounts'];

function securityMiddleware(req: NextRequest) {
  const ua = req.headers.get('user-agent')?.toLowerCase() ?? '';
  const url = req.nextUrl.pathname.toLowerCase();
  const query = req.nextUrl.search.toLowerCase();
  const ip = req.headers.get('x-forwarded-for') || 'unknown';

  if (BLOCKED_AGENTS.some((a) => ua.includes(a))) {
    return new NextResponse(JSON.stringify({ error: 'Forbidden' }), {
      status: 403,
    });
  }

  if (req.method === 'POST' && PROTECTED_API.some((p) => url.startsWith(p))) {
    const contentLength = req.headers.get('content-length');
    if (contentLength && Number(contentLength) > MAX_BODY_SIZE) {
      return new NextResponse(JSON.stringify({ error: 'Payload too large.' }), {
        status: 413,
      });
    }
  }

  if (BLOCKED_PATTERNS.some((k) => query.includes(k) || url.includes(k))) {
    return new NextResponse(JSON.stringify({ error: 'Suspicious request' }), {
      status: 400,
    });
  }

  if (req.method === 'GET' && url.startsWith('/api/')) {
    const suspicious =
      url.includes('shell') ||
      url.includes('bash') ||
      url.includes('cmd') ||
      url.includes('sh') ||
      url.includes('exec') ||
      url.includes('run') ||
      url.includes('wget') ||
      url.includes('curl');

    if (suspicious) {
      console.warn('⚠️ BLOCKED API SCAN:', ip, ua, url);

      return new NextResponse(
        JSON.stringify({ error: 'Blocked suspicious request.' }),
        { status: 403 },
      );
    }
  }

  return NextResponse.next();
}

export default withAuth(
  async function proxy(req: NextRequest) {
    const security = securityMiddleware(req);
    if (security.status !== 200) return security;

    const token = await getToken({ req });
    const isAuthPage = req.nextUrl.pathname.startsWith('/auth/signIn');
    const verifyPage = req.nextUrl.pathname.startsWith('/auth/verify');

    if (token) {
      if (isAuthPage) {
        return NextResponse.redirect(new URL('/dashboard/users', req.url));
      }
      return NextResponse.next();
    } else {
      if (verifyPage) {
        return NextResponse.next();
      }
      if (!isAuthPage) {
        return NextResponse.redirect(new URL('/auth/signIn', req.url));
      }
      return NextResponse.next();
    }
  },
  {
    callbacks: {
      authorized: ({token}) => {
        // Nếu không có token (chưa đăng nhập) thì chặn
        //if (!token) return false;
        // Nếu không có role hoặc role không hợp lệ thì bỏ qua quyền truy cập
        // Ngược lại cho phép
        return !!token;
      },
    },
  },
);

export const config = {
  matcher: [
    '/',
    '/dashboard/:path*',
    '/account/:path*',
    '/me/:path*',
  ],
};
