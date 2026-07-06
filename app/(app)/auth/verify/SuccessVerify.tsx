'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export default function SuccessVerify() {
  const router = useRouter();

  const goToLogin = () => {
    router.push('/auth/signIn');
  };

  return (
    <div className="flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-lg text-center">
        {/* Icon success */}
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
            <svg
              className="w-12 h-12"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>

        <h2 className="text-2xl font-bold mb-2">Xác minh thành công!</h2>

        <p className="text-gray-600 mb-6">
          Tài khoản của bạn đã được xác minh. Bạn có thể đăng nhập ngay bây giờ.
        </p>

        <Button
          onClick={goToLogin}
          className="w-full h-12 bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 transition-all shadow font-semibold"
        >
          Trở lại đăng nhập
        </Button>
      </div>
    </div>
  );
}
