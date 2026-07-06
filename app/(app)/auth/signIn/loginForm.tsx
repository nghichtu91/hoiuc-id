'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiCheckboxCircleFill } from '@remixicon/react';
import { LoaderCircleIcon,LockKeyhole,EyeIcon,EyeOffIcon } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import z from 'zod';
import { Alert,AlertIcon,AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input,InputWrapper } from '@/components/ui/input';

export default function LoginForm() {
  const [isLoading,setIsLoading] = useState(false);

  const FormSchema = z.object({
    username: z
      .string({ required_error: 'Vui lòng nhập tài khoản' })
      .min(1,'Vui lòng nhập tên đăng nhập'),
    password: z
      .string({ required_error: 'Vui lòng nhập mật khẩu' })
      .min(1,'Vui lòng nhập mật khẩu'),
  });
  const signInForm = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    mode: 'onSubmit',
    defaultValues: {
      username: '',
      password: '',
    },
  });

  // const
  const router = useRouter();

  const handleSubmit = async () => {
    setIsLoading(true);
    const fields = signInForm.getValues();
    const res = await signIn('credentials',{
      redirect: false,
      ...fields,
    });

    if (res?.error) {
      setIsLoading(false);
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
            <AlertTitle>{res?.error}</AlertTitle>
          </Alert>
        ),
        { duration: 2000,position: 'top-right' },
      );
    } else {
      router.push('/dashboard/users');
    }
  };

  const [showPassword,setShowPassword] = useState(false);

  return (
    <div className="my-6 w-full flex flex-col sm:max-w-md grid gap gap-4 bg-white shadow p-5 rounded-lg">
      <div>
        <h2 className="flex w-full mb-4 text-primary justify-center text-2xl sm:text-3xl font-bold">
          Đăng Nhập
        </h2>
      </div>
      <div>
        <Form {...signInForm}>
          <form
            onSubmit={signInForm.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            <FormField
              control={signInForm.control}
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
                    <Input
                      className="h-12"
                      {...field}
                      placeholder="Nhập tên đăng nhập"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={signInForm.control}
              name="password"
              render={({ field }) => (
                <FormItem className="relative  w-full">
                  <FormLabel className="absolute -top-3 left-3 px-2 bg-white text-sm font-semibold text-gray-700">
                    Mật khẩu
                  </FormLabel>
                  <FormControl
                    className="w-full px-3 py-3 border border-gray-300 rounded-xl text-gray-800 placeholder:text-gray-400
                focus:outline-none
                focus:ring-2 focus:ring-blue-500 
                focus:border-blue-500
                transition
              "
                  >
                    <InputWrapper className="h-12">
                      <LockKeyhole />
                      <Input
                        type={showPassword ? "text" : "password"}
                        size="md"
                        placeholder="Nhập mật khẩu"
                        {...field}
                      />
                      {showPassword ?
                        <Button type="button" onClick={() => setShowPassword(false)} size="sm" variant="dim" mode="icon" className="size-5 -me-0.5">
                          <EyeIcon />
                        </Button> :
                        <Button type="button" onClick={() => setShowPassword(true)} size="sm" variant="dim" mode="icon" className="size-5 -me-0.5">
                          <EyeOffIcon />
                        </Button>}
                    </InputWrapper>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              size="lg"
              type="submit"
              className="w-full font-medium text-lg"
              variant="primary"
              disabled={isLoading}
            >
              {isLoading ? (
                <LoaderCircleIcon className="animate-spin size-4" />
              ) : null}
              Đăng nhập
            </Button>
          </form>
          <div className="flex mt-4 justify-between">
            <div className="">
              <p className="text-sm text-muted-foreground">
                Chưa có tài khoản?{' '}
                <Link
                  href="/auth/register"
                  className="text-orange-500 hover:text-orange-800"
                >
                  Đăng ký
                </Link>
              </p>
            </div>
            <div className="">
              <p className="text-sm text-muted-foreground">
                <Link
                  href="/auth/forgot"
                  className="text-orange-500 hover:text-orange-800"
                >
                  Quên mật khẩu
                </Link>
              </p>
            </div>
          </div>
        </Form>
      </div>
    </div>
  );
}
