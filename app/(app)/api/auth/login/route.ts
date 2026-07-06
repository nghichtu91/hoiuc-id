import { NextRequest, NextResponse } from 'next/server';

// Sử dụng lại mảng `users` nếu chung module hoặc mock lại
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const users: any[] = [];

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { email, password } = body;

  if (!email || !password) {
    return NextResponse.json(
      { error: 'Thiếu email hoặc mật khẩu' },
      { status: 400 },
    );
  }

  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) {
    return NextResponse.json(
      { error: 'Email hoặc mật khẩu không đúng' },
      { status: 401 },
    );
  }

  return NextResponse.json({
    message: 'Đăng nhập thành công',
    user: { id: user.id, name: user.name, email: user.email },
  });
}
