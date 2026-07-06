import type { Metadata } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';

export const metadata: Metadata = {
  title: 'Thông tin tài khoản',
  description: 'Trang người dùng',
};

export default async function HomePage() {
  const session = await getServerSession(authOptions);
  const username = session?.user.name || 'Guest';
  return (
    <div className="container h-screen flex justify-center py-5">
      <div className="w-full">
        <p>
          Xin chào: <i className="text-orange-500">{username}</i> chúng tôi sẽ
          cập nhật tính năng trong thời gian tới.
        </p>
      </div>
    </div>
  );
}
