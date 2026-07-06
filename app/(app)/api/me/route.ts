import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { ApiResponse } from '@/types/api';
import { IUserReponse } from '@/types/user';
import { authOptions } from '@/lib/auth';
import { requireAuth } from '@/lib/auth-utils';

export async function GET(req: NextRequest) {
  const token = await requireAuth(req);
  if (token instanceof NextResponse) {
    return NextResponse.json(
      { success: false, message: 'Có lỗi không tải được' },
      { status: 401 },
    ); // trả về 401 hoặc 403 nếu lỗi
  }
  const session = await getServerSession(authOptions);
  const userReponse: ApiResponse<IUserReponse> = {
    success: true,
    data: {
      username: session?.user?.userName,
      fullName: session?.user?.realName,
      phone: session?.user?.phoneNumber,
      birthDay: session?.user?.birthDay
        ? new Date(session.user.birthDay)
        : undefined,
      balance: session?.user.totalMoney,
      lastlogin: session?.user.lastLoginDate,
      vippoint: session?.user.vipLevel,
      verifyStatus: session?.user.verifyStatus,
      charList: session?.user.charList || []
    },
  };
  return NextResponse.json(userReponse);
}
