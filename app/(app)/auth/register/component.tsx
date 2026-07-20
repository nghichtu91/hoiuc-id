'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiCheckboxCircleFill } from '@remixicon/react';
import axios, { AxiosError } from 'axios';
import {
  CalendarIcon,
  EyeIcon,
  EyeOffIcon,
  LoaderCircleIcon,
  LockKeyhole,
  Phone,
  User,
} from 'lucide-react';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { ApiResponse } from '@/types/api';
import { ErrorResponse, IUserRegister } from '@/types/user';
import api from '@/lib/axiosInstance';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input, InputWrapper } from '@/components/ui/input';

export default function RegisterPage() {
  const { executeRecaptcha } = useGoogleReCaptcha();
  const [isRegister, setIsRegister] = useState<boolean>(false);
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const isLeapYear = (year: number) => {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  };

  const isValidDate = (day: number, month: number, year: number) => {
    if (month < 1 || month > 12) return false;
    const daysInMonth = [
      31,
      isLeapYear(year) ? 29 : 28,
      31,
      30,
      31,
      30,
      31,
      31,
      30,
      31,
      30,
      31,
    ];
    return (
      month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth[month - 1]
    );
  };

  const FormSchema = z
    .object({
      username: z
        .string({ required_error: 'Vui lòng nhập tài khoản' })
        .regex(/^[a-zA-Z0-9]+$/, 'Tải khoản chỉ nhập ký tự và số')
        .min(6, 'Nhập tối thiểu 6 ký tự')
        .max(32, 'Nhập tối đa 32 ký tự'),
      fullname: z
        .string({ required_error: 'Vui lòng nhập họ tên' })
        .min(6, 'Nhập tối thiểu 6 ký tự')
        .max(50, 'Nhập tối đa 50 ký tự'),
      /*email: z
        .string({ required_error: 'Vui lòng nhập email' })
        .email({ message: 'Địa chỉ email không đúng định dạng.' })
        .optional(),*/
      phone: z
        .string({ required_error: 'Vui lòng nhập số điện thoại' })
        .min(1, 'Vui lòng nhập số điện thoại')
        .transform((val) => val.trim()) // loại bỏ khoảng trắng
        .refine(
          (val) =>
            val === '' ||
            /^(03[2-9]|05[6|8|9]|07[0|6-9]|08[1-7|8|9]|09[0-9])\d{7}$/.test(
              val,
            ),
          {
            message: 'Số điện thoại không hợp lệ',
          },
        ),
      password: z
        .string({ required_error: 'Vui lòng nhập mật khẩu' })
        .regex(/^(?=.*[a-zA-Z])(?=.*\d).+$/, {
          message: 'Mật khẩu phải chữ và số.',
        })
        .min(8, 'Nhập ít nhất 8 ký tự')
        .max(32, 'Nhập tối đa 32 ký tự'),
      confirmPassword: z.string({
        required_error: 'Vui lòng nhập lại mật khẩu',
      }),
      singleDate: z
        .string()
        .refine((value) => {
          const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
          if (!match) return false;
          const d = +match[1];
          const m = +match[2];
          const y = +match[3];
          return value && isValidDate(d, m, y);
        }, 'Ngày không tồn tại')
        .refine((value) => {
          const [d, m, y] = value.split('/').map(Number);
          const birth = new Date(y, m - 1, d);

          const today = new Date();
          let age = today.getFullYear() - birth.getFullYear();
          const mDiff = today.getMonth() - birth.getMonth();
          if (mDiff < 0 || (mDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
          }
          return age >= 18;
        }, 'Bạn phải đủ 18 tuổi')
        .refine((value) => {
          const [d, m, y] = value.split('/').map(Number);
          const inputDate = new Date(y, m - 1, d);
          const today = new Date();
          today.setHours(0, 0, 0, 0);

          return inputDate <= today;
        }, 'Không được chọn ngày trong tương lai'),
    })
    .refine((data) => data.password === data.confirmPassword, {
      path: ['confirmPassword'],
      message: 'Mật khẩu không khớp',
    });

  const registerForm = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    mode: 'onChange',
    defaultValues: {
      fullname: '',
      username: '',

      phone: '',
      password: '',
      confirmPassword: '',
      singleDate: '',
    },
  });

  const goToPage = (username?: string, email?: string) => {
    router.push(`/auth/verify?username=${username}&email=${email}`);
  };

  const goToSign = () => {
    router.push(`/auth/signIn`);
  };

  const toUTCISOString = (ddmmyyyy: string) => {
    const [d, m, y] = ddmmyyyy.split('/').map(Number);

    // Tạo Date theo LOCAL TIME (00:00:00)
    const localDate = new Date(y, m - 1, d, 0, 0, 0, 0);

    // Convert sang UTC ISO
    return localDate.toISOString();
  };

  const handleSubmit = async () => {
    const fields = registerForm.getValues();
    setIsRegister(true);
    let CaptchaToken: string | null = null;
    if (executeRecaptcha) {
      CaptchaToken = await executeRecaptcha('register');
    }

    const registerFields: IUserRegister = {
      username: fields.username,
      phone: fields.phone,
      password: fields.password,
      fullName: fields.fullname,
      dateOfBirth: toUTCISOString(fields.singleDate),
    };

    try {
      const res = await api.post<ApiResponse<string>>(
        '/auth/register',
        { ...registerFields, captchaToken: CaptchaToken },
        {
          headers: {
            'Content-Type': 'application/json',
          },
          withCredentials: true,
        },
      );

      if (res.data) {
        toast.custom(
          (t) => (
            <Alert
              variant="success"
              onClose={() => toast.dismiss(t)}
              close={true}
            >
              <AlertIcon>
                <RiCheckboxCircleFill />
              </AlertIcon>
              <AlertTitle>Đăng ký tài khoản thành công.</AlertTitle>
            </Alert>
          ),
          { duration: 2000, position: 'top-right' },
        );

        if (res.status == 200) {
          goToSign();
        } else {
          goToPage(fields.username, '');
        }
      }
      //setIsRegister(false);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        const ss = err as AxiosError;
        const errorsReponse = ss.response?.data as unknown as ErrorResponse;
        toast.custom(
          (t) => (
            <Alert
              variant="destructive"
              onClose={() => toast.dismiss(t)}
              close={true}
            >
              <AlertIcon>
                <RiCheckboxCircleFill />
              </AlertIcon>
              <AlertTitle>{errorsReponse.error}</AlertTitle>
            </Alert>
          ),
          { duration: 2000, position: 'top-right' },
        );
        setIsRegister(false);
      }
    } finally {
      setIsRegister(false);
    }
  };

  const formatDate = (input: string) => {
    // chỉ giữ số và /
    const value = input.replace(/[^\d/]/g, '');
    // chỉ cho tối đa 2 dấu /
    const parts = value.split('/').slice(0, 3);
    // Giới hạn độ dài từng phần
    if (parts[0]) parts[0] = parts[0].slice(0, 2); // day
    if (parts[1]) parts[1] = parts[1].slice(0, 2); // month
    if (parts[2]) parts[2] = parts[2].slice(0, 4); // year

    return parts.join('/');
  };

  const normalizeDate = (value: string) => {
    const match = value.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (!match) return value;

    const d = match[1].padStart(2, '0');
    const m = match[2].padStart(2, '0');

    return `${d}/${m}/${match[3]}`;
  };

  function cleanDateInput(input: string): string {
    let result = '';
    let slashCount = 0;

    for (const character of input) {
      if (/\d/.test(character)) {
        result += character;
      } else if (character === '/' && slashCount < 2) {
        result += '/';
        slashCount++;
      }
    }

    return result.slice(0, 10);
  }

  function autoFormatDate(input: string, isDeleting = false): string {
    const cleaned = cleanDateInput(input);

    // Khi xóa: không format lại
    if (isDeleting) {
      return cleaned;
    }

    // Input đang có dấu /
    // Ví dụ: 9//2026 hoặc 09/7/2026
    if (cleaned.includes('/')) {
      return formatDateWithSlash(cleaned);
    }

    // Input chỉ chứa số
    return formatDateDigits(cleaned);
  }

  function formatDateWithSlash(input: string): string {
    const slashCount = (input.match(/\//g) ?? []).length;
    const parts = input.split('/');

    let day = (parts[0] ?? '').slice(0, 2);
    let month = (parts[1] ?? '').slice(0, 2);
    const year = (parts[2] ?? '').slice(0, 4);

    let hasDaySlash = slashCount >= 1;
    let hasMonthSlash = slashCount >= 2;

    // 9 => 09/
    // 2/ => 02/
    if (day.length === 1 && (Number(day) >= 4 || hasDaySlash)) {
      day = day.padStart(2, '0');
      hasDaySlash = true;
    }

    // Đủ 2 số ngày thì tự thêm /
    if (day.length === 2) {
      hasDaySlash = true;
    }

    // 09/7 => 09/07/
    // 09/1/ => 09/01/
    if (month.length === 1 && (Number(month) >= 2 || hasMonthSlash)) {
      month = month.padStart(2, '0');
      hasMonthSlash = true;
    }

    // Đủ 2 số tháng thì tự thêm /
    if (month.length === 2) {
      hasMonthSlash = true;
    }

    let result = day;

    if (hasDaySlash) {
      result += `/${month}`;
    }

    if (hasMonthSlash) {
      result += `/${year}`;
    }

    return result.slice(0, 10);
  }

  function formatDateDigits(input: string): string {
    const digits = input.replace(/\D/g, '').slice(0, 8);

    if (!digits) {
      return '';
    }

    let day: string;

    const firstDayDigit = Number(digits[0]);

    // Nhập 4-9: chắc chắn là ngày một chữ số
    if (firstDayDigit >= 4) {
      day = `0${digits[0]}`;

      return formatMonthAndYear(day, digits.slice(1));
    }

    if (digits.length === 1) {
      return digits;
    }

    day = digits.slice(0, 2);

    // Ví dụ 39: hiểu là ngày 03, tháng bắt đầu bằng 9
    if (Number(day) > 31) {
      day = `0${digits[0]}`;

      return formatMonthAndYear(day, digits.slice(1));
    }

    return formatMonthAndYear(day, digits.slice(2));
  }

  function formatMonthAndYear(day: string, remaining: string): string {
    if (!remaining) {
      return `${day}/`;
    }

    const firstMonthDigit = Number(remaining[0]);

    // Nhập tháng 2-9: chắc chắn là tháng một chữ số
    if (firstMonthDigit >= 2) {
      const month = `0${remaining[0]}`;
      const year = remaining.slice(1, 5);

      return `${day}/${month}/${year}`;
    }

    if (remaining.length === 1) {
      return `${day}/${remaining}`;
    }

    let month = remaining.slice(0, 2);
    let yearStart = 2;

    if (Number(month) > 12) {
      month = `0${remaining[0]}`;
      yearStart = 1;
    }

    const year = remaining.slice(yearStart, yearStart + 4);

    return `${day}/${month}/${year}`;
  }

  return (
    <div className="my-6 w-full flex flex-col sm:max-w-md grid gap gap-4 bg-white shadow p-5 rounded-lg">
      <div>
        <h2 className="flex w-full mb-4 text-primary justify-center text-2xl sm:text-3xl font-bold">
          Đăng Ký Tài Khoản
        </h2>
      </div>
      <div className="space-2">
        <Form {...registerForm}>
          <form
            onSubmit={registerForm.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            <FormField
              control={registerForm.control}
              name="fullname"
              render={({ field }) => (
                <FormItem className="relative w-full">
                  <FormLabel className="absolute -top-3 left-3 px-2 bg-white text-sm font-semibold text-gray-700">
                    Họ và tên
                  </FormLabel>
                  <FormControl
                    className="w-full px-3 py-3 border border-gray-300 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 
                focus:border-blue-500
                transition
              "
                  >
                    <InputWrapper className="h-12">
                      <User />
                      <Input
                        size="lg"
                        placeholder="Nhập tên tài khoản"
                        {...field}
                      />
                    </InputWrapper>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={registerForm.control}
              name="username"
              render={({ field }) => (
                <FormItem className="relative w-full">
                  <FormLabel className="absolute -top-3 left-3 px-2 bg-white text-sm font-semibold text-gray-700">
                    Tên đăng nhập
                  </FormLabel>
                  <FormControl
                    className="w-full px-3 py-3 border border-gray-300 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 
                focus:border-blue-500
                transition
              "
                  >
                    <InputWrapper className="h-12">
                      <User />
                      <Input
                        size="lg"
                        placeholder="Nhập tên tài khoản"
                        {...field}
                      />
                    </InputWrapper>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={registerForm.control}
              name="singleDate"
              render={({ field }) => (
                <FormItem className="relative w-full">
                  <FormLabel className="absolute -top-3 left-3 px-2 bg-white text-sm font-semibold text-gray-700">
                    Ngày sinh
                  </FormLabel>
                  <FormControl
                    className="w-full px-3 py-3 border border-gray-300 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 
                focus:border-blue-500
                transition
              "
                  >
                    <InputWrapper className="h-12">
                      <CalendarIcon />
                      <Input
                        size="md"
                        placeholder="Ngày/tháng/năm"
                        {...field}
                        onChange={(e) => {
                          const nativeEvent = e.nativeEvent as InputEvent;

                          const isDeleting =
                            nativeEvent.inputType?.startsWith('delete');

                          const formattedValue = autoFormatDate(
                            e.target.value,
                            isDeleting,
                          );
                          field.onChange(formatDate(formattedValue));
                        }}
                        onBlur={(e) =>
                          field.onChange(normalizeDate(e.target.value))
                        }
                      />
                    </InputWrapper>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={registerForm.control}
              name="phone"
              render={({ field }) => (
                <FormItem className="relative w-full">
                  <FormLabel className="absolute -top-3 left-3 px-2 bg-background text-sm font-semibold text-gray-700">
                    Số điện thoại
                  </FormLabel>
                  <FormControl
                    className="w-full px-3 py-3 border border-gray-300 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 
                focus:border-blue-500
                transition"
                  >
                    <InputWrapper className="h-12">
                      <Phone />
                      <Input
                        size="lg"
                        type="tel"
                        placeholder="Nhập số điện thoại"
                        {...field}
                      />
                    </InputWrapper>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={registerForm.control}
              name="password"
              render={({ field }) => (
                <FormItem className="relative w-full">
                  <FormLabel className="absolute -top-3 left-3 px-2 bg-white text-sm font-semibold text-gray-700">
                    Mật khẩu
                  </FormLabel>
                  <FormControl
                    className="w-full px-3 py-3 border border-gray-300 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 
                focus:border-blue-500
                transition
              "
                  >
                    <InputWrapper className="h-12">
                      <LockKeyhole />
                      <Input
                        size="lg"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Nhập mật khẩu"
                        {...field}
                      />

                      {showPassword ? (
                        <Button
                          type="button"
                          onClick={() => setShowPassword(false)}
                          size="sm"
                          variant="dim"
                          mode="icon"
                          className="size-5 -me-0.5"
                        >
                          <EyeIcon />
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          onClick={() => setShowPassword(true)}
                          size="sm"
                          variant="dim"
                          mode="icon"
                          className="size-5 -me-0.5"
                        >
                          <EyeOffIcon />
                        </Button>
                      )}
                    </InputWrapper>
                  </FormControl>
                  {/* <FormDescription>
                    Chỉ được nhập chữ thường và số.
                  </FormDescription> */}
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={registerForm.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem className="relative w-full">
                  <FormLabel className="absolute -top-3 left-3 px-2 bg-white text-sm font-semibold text-gray-700">
                    Nhập lại mật khẩu
                  </FormLabel>
                  <FormControl
                    className="w-full px-3 py-3 border border-gray-300 rounded-xl text-gray-800 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 
                focus:border-blue-500
                transition
              "
                  >
                    <InputWrapper className="h-12">
                      <LockKeyhole />
                      <Input
                        size="lg"
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="Nhập lại mật khẩu"
                        {...field}
                      />
                      {showConfirmPassword ? (
                        <Button
                          type="button"
                          onClick={() => setShowConfirmPassword(false)}
                          size="sm"
                          variant="dim"
                          mode="icon"
                          className="size-5 -me-0.5"
                        >
                          <EyeIcon />
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          onClick={() => setShowConfirmPassword(true)}
                          size="sm"
                          variant="dim"
                          mode="icon"
                          className="size-5 -me-0.5"
                        >
                          <EyeOffIcon />
                        </Button>
                      )}
                    </InputWrapper>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              disabled={isRegister}
              size="lg"
              type="submit"
              className="w-full font-medium text-lg"
            >
              {isRegister ? (
                <LoaderCircleIcon className="animate-spin size-4" />
              ) : null}
              Đăng ký
            </Button>
          </form>
          <p className=" text-sm text-muted-foreground mt-1">
            Đã có tài khoản?{' '}
            <Link
              href="/auth/signIn"
              className="text-orange-500 hover:text-orange-800"
            >
              Đăng nhập
            </Link>
          </p>
          <p className="text-center text-sm text-muted-foreground leading-relaxed mt-1">
            Khi nhấn nút đăng ký đồng nghĩa với việc bạn đã chấp nhận
            <br />
            <a
              target="_blank"
              href="https://ghmgames.vn/policy.html"
              className="text-rose-600 hover:underline"
            >
              Điều khoản dịch vụ GHM Games.
            </a>
          </p>
        </Form>
      </div>
    </div>
  );
}
