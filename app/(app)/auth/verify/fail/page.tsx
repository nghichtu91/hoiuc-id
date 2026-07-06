import { Metadata } from 'next';
import FailVerify from '../FailVerify';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Xác thực tài khoản thất bại',
    description: 'Hệ thống tài khoản',
  };
}

export default async function FailVerifyPage() {
  return <FailVerify />;
}
