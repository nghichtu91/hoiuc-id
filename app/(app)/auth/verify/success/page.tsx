import { Metadata } from 'next';
import SuccessVerify from '../SuccessVerify';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Xác thực tài khoản thành công',
    description: 'Hệ thống tài khoản',
  };
}

export default async function VerifySuccessPage() {
  return <SuccessVerify />;
}
