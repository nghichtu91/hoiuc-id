import type { Metadata } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import UserComponent from './component';

export const metadata: Metadata = {
  title: 'Thông tin tài khoản',
  description: 'Trang người dùng',
};

export default async function UserPageMain() {
  const session = await getServerSession(authOptions);

  return (
    <UserComponent
      username={session?.user.userName}
      user={{
        fullName: session?.user.realName,
        verifyStatus: session?.user.verifyStatus,
        lastlogin: session?.user.lastLoginDate,
        vippoint: session?.user.vipLevel,
        birthDay: session?.user.birthDay
          ? new Date(session.user.birthDay)
          : undefined,
        phone: session?.user.phoneNumber,
        charList: session?.user.charList || [],
      }}
    />
  );
}
