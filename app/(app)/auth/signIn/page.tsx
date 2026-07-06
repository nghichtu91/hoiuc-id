import { Metadata } from 'next';
import LoginForm from './loginForm';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Đăng nhập',
    description: 'Trang đăng nhập hệ thống',
  };
}

export default async function AuthPage() {
  return <LoginForm />;
}
