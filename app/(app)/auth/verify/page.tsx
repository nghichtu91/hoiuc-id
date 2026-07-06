import { Metadata } from 'next';
//import { UserService } from '@/services/UserService';
import VerifyForm from './VerifyForm';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Xác thực tài khoản',
    description: 'Hệ thống tài khoản',
  };
}

export default async function VerifyPage({
  searchParams,
}: {
  searchParams: Promise<{ otp?: string; username?: string }>;
}) {
  const params = await searchParams;
  return <VerifyForm username={params?.username || ''} />;
}
