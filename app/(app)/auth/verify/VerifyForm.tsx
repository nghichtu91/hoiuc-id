'use client';

import { useCallback, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import { LoaderCircleIcon } from 'lucide-react';
import { useForm } from 'react-hook-form';
import z from 'zod';
import { ApiResponse } from '@/types/api';
import api from '@/lib/axiosInstance';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';

export default function VerifyOTPForm({ username }: { username: string }) {
  const [isVerify, setIsVerify] = useState<boolean>(false);
  const router = useRouter();
  const inputRefs = useRef<HTMLInputElement[]>([]);
  const OtpSchema = z.object({
    d1: z.string().min(1).max(1).regex(/^\d$/, 'Phải là 1 chữ số'),
    d2: z.string().min(1).max(1).regex(/^\d$/, 'Phải là 1 chữ số'),
    d3: z.string().min(1).max(1).regex(/^\d$/, 'Phải là 1 chữ số'),
    d4: z.string().min(1).max(1).regex(/^\d$/, 'Phải là 1 chữ số'),
    d5: z.string().min(1).max(1).regex(/^\d$/, 'Phải là 1 chữ số'),
    d6: z.string().min(1).max(1).regex(/^\d$/, 'Phải là 1 chữ số'),
  });
  type OtpType = z.infer<typeof OtpSchema>;

  const otpForm = useForm<OtpType>({
    resolver: zodResolver(OtpSchema),
    mode: 'onChange',
    defaultValues: {
      d1: '',
      d2: '',
      d3: '',
      d4: '',
      d5: '',
      d6: '',
    },
  });

  const goToPage = () => {
    router.push('/auth/verify/success?status=success');
  };

  const goToVerifyPage = () => {
    router.push(`/auth/verify/fail?username=${username}`);
  };

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>, idx: number) => {
      const val = e.target.value;

      if (!/^\d*$/.test(val)) {
        e.target.value = '';
        return;
      }

      // Paste nhiều ký tự
      if (val.length > 1) {
        const digits = val.slice(0, 6).split('');

        digits.forEach((d, i) => {
          const ref = inputRefs.current[idx + i];
          if (ref) ref.value = d;
        });

        const nextIndex = Math.min(idx + digits.length - 1, 5);
        inputRefs.current[nextIndex]?.focus();
        return;
      }

      // Di chuyển focus
      if (val && idx < 5) {
        inputRefs.current[idx + 1]?.focus();
      }
    },
    [],
  );

  const handleBackspace = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
      if (e.key === 'Backspace' && !e.currentTarget.value && idx > 0) {
        inputRefs.current[idx - 1]?.focus();
      }
    },
    [],
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent, idx: number) => {
      e.preventDefault();

      const paste = e.clipboardData.getData('text').replace(/\D/g, '');
      if (!paste) return;

      const digits = paste.slice(0, 6).split('');

      digits.forEach((digit, i) => {
        const ref = inputRefs.current[idx + i];
        if (ref) {
          ref.value = digit;

          // Cập nhật RHF
          const fieldName = `d${idx + i + 1}` as keyof OtpType;
          otpForm.setValue(fieldName, digit, { shouldValidate: true });
        }
      });

      const lastIndex = Math.min(idx + digits.length - 1, 5);
      inputRefs.current[lastIndex]?.focus();
    },
    [otpForm],
  );

  // ---- Submit ----
  const onSubmit = async (data: OtpType) => {
    const otp = Object.values(data).join('');
    setIsVerify(true);
    try {
      const res = await api.post<ApiResponse<string>>(
        '/auth/verify',
        { otp: otp, username: username },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          withCredentials: true,
        },
      );

      if (res.data) {
        goToPage();
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        goToVerifyPage();
      }
    } finally {
      setIsVerify(false);
    }
    // TODO: verify otp API
  };

  const fields = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6'] as const;

  return (
    <div className="flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white w-full max-w-sm rounded-2xl shadow-lg p-6">
        <h2 className="text-2xl font-bold text-center mb-4">Xác minh mã OTP Zalo</h2>

        <p className="text-gray-600 text-center mb-6">
          Vui lòng nhập mã OTP 6 số đã gửi đến số điện thoại của bạn.
        </p>

        {/* Input OTP */}
        <div className="justify-between gap-2">
          <Form {...otpForm}>
            <form onSubmit={otpForm.handleSubmit(onSubmit)} className="">
              <div className="flex gap-2 justify-center mb-2">
                {fields.map((key, i) => (
                  <FormField
                    key={key}
                    control={otpForm.control}
                    {...otpForm.register(key as keyof OtpType)}
                    render={({ field: rhfField }) => (
                      <FormItem className="">
                        <FormControl>
                          <input
                            maxLength={1}
                            {...rhfField}
                            className="w-12 h-14 text-center text-xl font-bold border border-gray-300 
                         rounded-lg focus:border-blue-500 focus:ring-2 focus:ring-blue-300 
                         outline-none"
                            inputMode="numeric"
                            ref={(el) => {
                              rhfField.ref(el);
                              if (el) inputRefs.current[i] = el;
                            }}
                            onChange={(e) => {
                              rhfField.onChange(e);
                              handleChange(e, i);
                            }}
                            onKeyDown={(e) => handleBackspace(e, i)}
                            onPaste={(e) => handlePaste(e, i)}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                ))}
              </div>
              <Button
                disabled={isVerify}
                type="submit"
                className="mt-2 m-h-12 h-12 w-full bg-orange-600 text-white py-3 rounded-xl font-semibold hover:bg-orange-700 transition-all shadow"
              >
                {isVerify ? (
                  <LoaderCircleIcon className="animate-spin size-4" />
                ) : null}
                Xác minh
              </Button>
            </form>
          </Form>
        </div>
        {/*<p className="text-center text-sm text-gray-600 mt-4">
          Chưa nhận được mã?{" "}
          <button className="text-green-600 font-medium hover:underline">
            Gửi lại OTP Zalo
          </button>
        </p>*/}
      </div>
    </div>
  );
}
