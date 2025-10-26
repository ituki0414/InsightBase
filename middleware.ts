import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// 管理画面のベーシック認証
export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // 管理画面へのアクセス制限
  if (pathname.startsWith('/admin')) {
    const basicAuth = request.headers.get('authorization');

    if (basicAuth) {
      const authValue = basicAuth.split(' ')[1];
      const [user, password] = atob(authValue).split(':');

      // 環境変数から管理者認証情報を取得
      const validUser = process.env.ADMIN_USERNAME || 'admin';
      const validPassword = process.env.ADMIN_PASSWORD || 'change-this-password';

      if (user === validUser && password === validPassword) {
        return NextResponse.next();
      }
    }

    // 認証失敗時は401を返す
    return new NextResponse('Authentication required', {
      status: 401,
      headers: {
        'WWW-Authenticate': 'Basic realm="Admin Area"',
      },
    });
  }

  return NextResponse.next();
}

// 管理画面のみにミドルウェアを適用
export const config = {
  matcher: '/admin/:path*',
};
