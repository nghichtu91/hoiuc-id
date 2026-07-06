import type { Metadata } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import UserComponent from './component';

export const metadata: Metadata = {
  title: 'Quản Lý Giao Dịch',
  description:
    'Hệ thống quản lý và theo dõi các thông tin chi tiết giao dịch của người chơi',
};

export default async function UserPageMain() {
  const session = await getServerSession(authOptions);
  return (
    <>
      <UserComponent role={session?.user.role} />
    </>
  );
}
