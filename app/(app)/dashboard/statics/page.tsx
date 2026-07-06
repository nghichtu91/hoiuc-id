import type { Metadata } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import UserComponent from './component';

export const metadata: Metadata = {
  title: 'Thống kê',
  description: '',
};

export default async function StaticsPageMain() {
  const session = await getServerSession(authOptions);
  return (
    <>
      <UserComponent role={session?.user.role} />
    </>
  );
}
