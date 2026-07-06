'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';

export default function FailVerify() {
  const params = useSearchParams();
  const username = params.get('username');

  return (
    <div className="flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white w-full max-w-md p-8 rounded-2xl shadow-lg text-center">
        {/* Icon lỗi */}
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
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
                d="M12 9v4m0 4h.01M10 2h4l8 8v4l-8 8h-4l-8-8v-4l8-8z"
              />
            </svg>
          </div>
        </div>

        <h2 className="text-2xl font-bold mb-2">Xác minh thất bại!</h2>

        <p className="text-gray-600 mb-6">
          Mã OTP không hợp lệ hoặc đã hết hạn. Vui lòng thử lại.
        </p>

        {/* Link quay lại trang Verify */}
        <Link
          href={`/auth/verify?username=${username}`}
          className="inline-block w-full bg-red-600 text-white py-3 rounded-xl 
                     font-semibold hover:bg-red-700 transition-all shadow"
        >
          Thử lại
        </Link>
      </div>
    </div>
  );
}
