import { Metadata } from 'next';
import RegisterForm from './component';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Đăng ký tài khoản',
    description: 'Trang đăng ký tài khoản',
  };
}

export default async function RegisterPage() {
  return <RegisterForm />;
}
