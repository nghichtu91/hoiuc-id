import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';

export async function requireAuth(req: NextRequest, roles?: string[]) {
  const token = await getToken({ req });

  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  if (roles && !roles.includes(token.role as string)) {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  return token; // trả về token để sử dụng tiếp
}
