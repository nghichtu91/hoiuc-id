'use client';

import { useState } from 'react';
import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiCheckboxCircleFill } from '@remixicon/react';
import axios, { AxiosError } from 'axios';
import {
  EyeIcon,
  EyeOffIcon,
  LoaderCircleIcon,
  LockKeyhole,
  Phone,
  User,
} from 'lucide-react';
//import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { ApiResponse } from '@/types/api';
import { eActions } from '@/types/apiRep';
//import { ApiResponse } from '@/types/api';
import { ErrorResponse } from '@/types/user';
import api from '@/lib/axiosInstance';
//import api from '@/lib/axiosInstance';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input, InputWrapper } from '@/components/ui/input';

export default function RegisterPage() {
  //const { executeRecaptcha } = useGoogleReCaptcha();
  const [isRegister, setIsRegister] = useState<boolean>(false);
  // const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const FormSchema = z
    .object({
      username: z
        .string({ required_error: 'Vui lòng nhập tài khoản' })
        .regex(/^[a-zA-Z0-9]+$/, 'Tải khoản chỉ nhập ký tự và số')
        .min(5, 'Nhập tối thiểu 5 ký tự')
        .max(32, 'Nhập tối đa 32 ký tự'),
      password: z
        .string({ required_error: 'Vui lòng nhập mật khẩu' })
        .regex(/^(?=.*[a-z])(?=.*\d).+$/, 'Mật khẩu phải có chữ thường và số')
        .min(8, 'Nhập ít nhất 8 ký tự')
        .max(32, 'Nhập tối đa 32 ký tự'),
      confirmPassword: z.string({
        required_error: 'Vui lòng nhập lại mật khẩu',
      }),
      d1: z
        .string()
        .min(6, 'Nhập ít nhất 6 chữ số')
        .max(8, 'Nhập tối đa 8 chữ số')
        .regex(/^\d+$/, 'Phải là số'),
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
    })
    .refine((data) => data.password === data.confirmPassword, {
      path: ['confirmPassword'],
      message: 'Mật khẩu không khớp',
    });

  const registerForm = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    mode: 'onChange',
    defaultValues: {
      username: '',
      password: '',
      confirmPassword: '',
      phone: '',
      d1: '',
    },
  });

  // const goToPage = (username?: string, email?: string) => {
  //   router.push(
  //     `/auth/verify?username=${username}&email=${email}&action=${eActions.FORGOT_PASSWORD}`,
  //   );
  // };

  const getOtp = async () => {
    const phone = registerForm.getValues('phone');
    const username = registerForm.getValues('username');
    if (!phone) {
      registerForm.setError('phone', {
        type: 'manual',
        message: 'Vui lòng nhập số điện thoại.',
      });
      registerForm.setFocus('phone');
      return;
    }

    if (!username) {
      registerForm.setError('username', {
        type: 'manual',
        message: 'Vui lòng nhập tài khoản.',
      });
      registerForm.setFocus('username');
      return;
    }

    const phoneis = await registerForm.trigger('phone');
    if (!phoneis) {
      registerForm.setFocus('phone');
      return;
    }

    try {
      const v = await api.post<ApiResponse<string>>('/getotp', {
        type: eActions.FORGOT_PASSWORD,
        phone: phone,
        username: username,
      });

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
            <AlertTitle>{v.data.message}</AlertTitle>
          </Alert>
        ),
        { duration: 2000, position: 'top-right' },
      );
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
      }
    }
  };

  const handleSubmit = async () => {
    const fields = registerForm.getValues();
    setIsRegister(true);
    try {
      const res = await api.post<ApiResponse<string>>(
        '/auth/forgot',
        {
          username: fields.username,
          password: fields.password,
          phone: fields.phone,
          otp: fields.d1,
        },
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
              <AlertTitle>{res.data.message}</AlertTitle>
            </Alert>
          ),
          { duration: 2000, position: 'top-right' },
        );
      }
      registerForm.reset();
      setIsRegister(false);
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

  return (
    <div className="my-6 w-full flex flex-col sm:max-w-md grid gap gap-4 bg-white shadow p-5 rounded-lg">
      <div>
        <h2 className="flex w-full mb-4 text-primary justify-center text-2xl sm:text-3xl font-bold">
          Quên Mật Khẩu
        </h2>
      </div>
      <div>
        <Form {...registerForm}>
          <form
            onSubmit={registerForm.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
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
                  <FormDescription></FormDescription>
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
            <FormField
              control={registerForm.control}
              name="d1"
              render={({ field }) => (
                <FormItem>
                  <div>
                    <FormLabel>Otp zalo: </FormLabel>
                    <Button
                      mode="link"
                      underline="solid"
                      asChild
                      onClick={() => {
                        getOtp();
                      }}
                    >
                      <p>Lấy Mã</p>
                    </Button>
                    <p className="text-xs">
                      Vui lòng bấm vào Lấy Mã, để lấy mã otp.
                    </p>
                  </div>
                  <FormControl>
                    <Input size="md" placeholder="Nhập mã otp" {...field} />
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
              Lấy Lại Mật Khẩu
            </Button>
          </form>
          <p className=" text-sm text-muted-foreground mt-4">
            Đã có tài khoản?{' '}
            <Link
              href="/auth/signIn"
              className="text-orange-500 hover:text-orange-800"
            >
              Đăng nhập
            </Link>
          </p>
        </Form>
      </div>
    </div>
  );
}
