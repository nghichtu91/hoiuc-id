import { Metadata } from 'next';
import ForgotForm from './component';

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: 'Quên mật khẩu',
    description: 'Quên mật khẩu',
  };
}

export default async function ForgotPage() {
  return <ForgotForm />;
}
