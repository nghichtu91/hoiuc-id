'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { zodResolver } from '@hookform/resolvers/zod';
import { useDirection } from '@radix-ui/react-direction';
import { RiCheckboxCircleFill, RiNotificationFill } from '@remixicon/react';
import axios, { AxiosError } from 'axios';
import { format } from 'date-fns';
import { formatInTimeZone } from 'date-fns-tz';
import {
  CalendarIcon,
  EyeIcon,
  EyeOffIcon,
  Info,
  ListCheckIcon,
  LoaderCircleIcon,
  Trash,
  User,
} from 'lucide-react';
import { signOut, useSession } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import z from 'zod';
import { ApiResponse } from '@/types/api';
import { AipServerUpdateInfoResponse, eActions, MyChar } from '@/types/apiRep';
import { ErrorResponse, IUserReponse } from '@/types/user';
import api from '@/lib/axiosInstance';
import {
  Alert,
  AlertIcon,
  AlertTitle,
  AlertToolbar,
} from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';

// interface IVipLevel {
//   point: number;
//   label: string;
// }

// const levelList: IVipLevel[] = [
//   { point: 1000,label: 'Cấp 1' },
//   { point: 3000,label: 'Cấp 2' },
//   { point: 6000,label: 'Cấp 3' },
//   { point: 10000,label: 'Cấp 4' },
//   { point: 15000,label: 'Cấp 5' },
//   { point: 21000,label: 'Cấp 6' },
//   { point: 28000,label: 'Cấp 7' },
//   { point: 36000,label: 'Cấp 8' },
//   { point: 45000,label: 'Cấp 9' },
//   { point: 55000,label: 'Cấp 10' },
// ];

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
  return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth[month - 1];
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

export default function UserPage({
  username,
  user,
}: {
  username?: string;
  user: IUserReponse;
}) {
  const [, setIsLoading] = useState(true);
  const [userInfo, setUserInfo] = useState<IUserReponse | null>(user);
  const [openEditModal, setOpenEditModal] = useState(false);
  const [isSubmit, setIsSubmit] = useState(false);
  const [openUpdateInfo, setOpenUpdateInfo] = useState<boolean>(false);
  const [action, setAction] = useState<eActions | undefined>(undefined);
  const { update } = useSession();
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showRepPassword, setShowRepPassword] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);
  const [openChangePhone, setOpenChangePhone] = useState<boolean>(false);
  const [charSelected, setCharSelect] = useState<MyChar | undefined>({
    gold: 0,
    knb: 0,
    charName: '',
    level: 0,
  });

  const FormSchema = z
    .object({
      password: z
        .string({ required_error: 'Vui lòng nhập mật khẩu' })
        .regex(/^(?=.*[a-zA-Z])(?=.*\d).+$/, {
          message: 'Mật khẩu phải chữ và số.',
        })
        .min(8, 'Nhập ít nhất 8 ký tự')
        .max(32, 'Nhập tối đa 32 ký tự'),
      oldPassword: z.string({
        required_error: 'Vui lòng nhập mật khẩu cấp 2',
      }),
      confirmPassword: z.string({
        required_error: 'Vui lòng nhập lại mật khẩu',
      }),

      d1: z
        .string()
        .min(6, 'Nhập ít nhất 6 chữ số')
        .max(8, 'Nhập tối đa 8 chữ số')
        .regex(/^\d+$/, 'Phải là số'),
    })
    .refine((data) => data.password === data.confirmPassword, {
      path: ['confirmPassword'],
      message: 'Mật khẩu không khớp',
    });

  const formUpdateSchema = z
    .object({
      fullName: z
        .string({ required_error: 'Vui lòng nhập họ và tên' })
        .min(6, 'Nhập ít nhất 8 ký tự'),
      phone: z
        .string({ required_error: 'Vui lòng nhập số điện thoại' })
        .transform((val) => val.trim()),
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
      d1: z
        .string({ required_error: 'Vui lòng nhập mã otp' })
        .min(6, 'Nhập ít nhất 6 chữ số')
        .max(8, 'Nhập tối đa 6 chữ số')
        .regex(/^\d+$/, 'Phải là 8 chữ số'),
    })
    .superRefine((data, ctx) => {
      // Nếu s === 1 thì BỎ QUA hoàn toàn, không cần check phone nữa
      if (userInfo?.verifyStatus === 1) return;

      // Ngược lại (s !== 1), tiến hành kiểm tra định dạng số điện thoại
      const phoneRegex =
        /^(03[2-9]|05[6|8|9]|07[0|6-9]|08[1-7|8|9]|09[0-9])\d{7}$/;

      if (data.phone !== '' && !phoneRegex.test(data.phone)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Số điện thoại không hợp lệ',
          path: ['phone'], // Chỉ định lỗi này thuộc về field phone
        });
      }
    });

  const changePhoneSchema = z.object({
    phone: z
      .string({ required_error: 'Vui lòng nhập số điện thoại' })
      .min(1, 'Vui lòng nhập số điện thoại')
      .transform((val) => val.trim()) // loại bỏ khoảng trắng
      .refine(
        (val) =>
          val === '' ||
          /^(03[2-9]|05[6|8|9]|07[0|6-9]|08[1-7|8|9]|09[0-9])\d{7}$/.test(val),
        {
          message: 'Số điện thoại không hợp lệ',
        },
      ),
    d2: z
      .string()
      .min(6, 'Nhập ít nhất 6 chữ số')
      .max(8, 'Nhập tối đa 8 chữ số')
      .regex(/^\d+$/, 'Phải là số'),
    d1: z
      .string()
      .min(6, 'Nhập ít nhất 6 chữ số')
      .max(8, 'Nhập tối đa 8 chữ số')
      .regex(/^\d+$/, 'Phải là số'),
  });

  const FormDeleteAccoutSchema = z.object({
    password: z
      .string({ required_error: 'Vui lòng nhập mật khẩu' })
      .regex(/^(?=.*[a-zA-Z])(?=.*\d).+$/, {
        message: 'Mật khẩu phải chữ và số.',
      })
      .min(8, 'Nhập ít nhất 8 ký tự')
      .max(32, 'Nhập tối đa 32 ký tự'),
    d1: z
      .string()
      .min(6, 'Nhập ít nhất 6 chữ số')
      .max(8, 'Nhập tối đa 8 chữ số')
      .regex(/^\d+$/, 'Phải là số'),
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    mode: 'onChange',
    defaultValues: {
      password: '',
      oldPassword: '',
      confirmPassword: '',
      d1: '',
    },
  });

  const formUpdateInfo = useForm<z.infer<typeof formUpdateSchema>>({
    resolver: zodResolver(formUpdateSchema),
    mode: 'onChange',
    defaultValues: {
      d1: '',
      fullName: userInfo?.fullName,
      phone: '',
    },
  });

  const formDeleteAccount = useForm<z.infer<typeof FormDeleteAccoutSchema>>({
    resolver: zodResolver(FormDeleteAccoutSchema),
    mode: 'onChange',
    defaultValues: {
      password: '',
      d1: '',
    },
  });

  const formChangePhone = useForm<z.infer<typeof changePhoneSchema>>({
    resolver: zodResolver(changePhoneSchema),
    mode: 'onChange',
    defaultValues: {
      phone: '',
      d1: '',
      d2: '',
    },
  });

  const { reset, getValues } = formUpdateInfo;

  const getOtp = async () => {
    try {
      const v = await api.post<ApiResponse<string>>('/getotp', {
        type: action,
        phone: getValues('phone'),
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

  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    const fetchData = async () => {
      try {
        const res = await api.get<ApiResponse<IUserReponse>>('/me', {});
        const user = res.data.data;
        if (!mounted || !user) return;
        setUserInfo(user);
      } catch (err) {
        if (axios.isAxiosError(err)) {
          console.error(err.message);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };
    fetchData();
    return () => {
      mounted = false;
    };
  }, []);

  // const hiddenPhone = (phone = '') => {
  //   if (!phone) return '';
  //   const str = phone || 'xxx';
  //   const masked = '*'.repeat(str.length - 3) + str.slice(-3);
  //   return masked;
  // };

  // const getVipLevel = useCallback((point = 0) => {
  //   const vip = { level: 0,nextPoint: 0,label: '' };
  //   for (let i = 0; i < levelList.length; i++) {
  //     if (point >= levelList[i].point) {
  //       vip.level = i + 1;
  //       vip.label = levelList[i].label;
  //       vip.nextPoint = levelList[i + 1]?.point ?? 1;
  //     } else {
  //       break;
  //     }
  //   }
  //   return vip;
  // },[]);

  const direction = useDirection();

  const openChangePasswordModal = () => {
    if (userInfo?.verifyStatus !== 1) return false;
    form.reset();
    setOpenEditModal(true);
    setIsSubmit(false);
    setAction(eActions.OTP_CHANGE_PASSWORD);
  };

  const updateUser = async (params: {
    password?: string;
    oldPassword?: string;
    otp?: string;
  }) => {
    try {
      const { data } = await api.post<AipServerUpdateInfoResponse>(
        `/me/changepass`,
        params,
        {
          headers: {
            'Content-Type': 'application/json',
          },
          withCredentials: true,
        },
      );

      setOpenEditModal(false);
      form.reset();

      toast.custom((t) => (
        <Alert
          variant="success"
          icon="primary"
          onClose={() => toast.dismiss(t)}
        >
          <AlertIcon>
            <RiCheckboxCircleFill />
          </AlertIcon>
          <AlertTitle>{data?.message}</AlertTitle>
        </Alert>
      ));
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
    } finally {
      setIsSubmit(false);
    }
  };

  function onSubmit() {
    setIsSubmit(true);
    const values = form.getValues();
    updateUser({
      password: values.password,
      oldPassword: values.oldPassword,
      otp: values.d1,
    });
  }

  const toUTCISOString = (ddmmyyyy: string) => {
    const [d, m, y] = ddmmyyyy.split('/').map(Number);

    // Tạo Date theo LOCAL TIME (00:00:00)
    const localDate = new Date(y, m - 1, d, 0, 0, 0, 0);

    // Convert sang UTC ISO
    return localDate.toISOString();
  };

  const onSubmitUpdateInfo = async () => {
    const t = formUpdateInfo.getValues();
    try {
      const res = await api.post<AipServerUpdateInfoResponse>(
        '/me/updateInfo',
        {
          opt: t.d1,
          phone: t.phone,
          dateOfBirth: toUTCISOString(t.singleDate),
          fullName: t.fullName,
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
        await update({
          user: res.data,
        });
        formUpdateInfo.resetField('d1');
        setOpenUpdateInfo(false);
        setUserInfo({
          ...userInfo,
          fullName: t.fullName,
          birthDay: new Date(toUTCISOString(t.singleDate)),
          balance: res.data?.totalGold,
          vippoint: res.data.vipLevel,
          lastlogin: res.data.lastLoginDate,
          verifyStatus: res.data.verifyStatus,
        });
      }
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

  const handleDeleteAccount = () => {
    setAction(eActions.DELETE_ACCOUNT);
    setOpenDeleteModal(true);
  };

  const handlerOpenUpdateInfo = () => {
    setAction(eActions.UPDATE_INFO);
    reset({
      fullName: userInfo?.fullName || '',
      singleDate: userInfo?.birthDay
        ? formatInTimeZone(userInfo.birthDay, 'Asia/Ho_Chi_Minh', 'dd/MM/yyyy')
        : '',
      phone: userInfo?.phone?.replace(/^84/, '0') || '',
      d1: '',
    });
    setOpenUpdateInfo(true);
  };

  const onSubmitDeleteAccount = async () => {
    const t = formDeleteAccount.getValues();
    try {
      const res = await api.post<AipServerUpdateInfoResponse>(
        '/me/delete',
        {
          opt: t.d1,
          password: t.password,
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

      signOut({ callbackUrl: '/auth/signIn' });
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

  const onHandlerOpenChangePhone = () => {
    setAction(eActions.CHANGE_PHONE);
    setOpenChangePhone(true);
  };

  const getChangePhoneOtp = async () => {
    const phone = formChangePhone.getValues('phone');

    if (!phone) {
      formChangePhone.setError('phone', {
        type: 'manual',
        message: 'Vui lòng nhập số điện thoại.',
      });
      formChangePhone.setFocus('phone');
      return;
    }

    const phoneis = await formChangePhone.trigger('phone');
    if (!phoneis) {
      formChangePhone.setFocus('phone');
      return;
    }

    try {
      const v = await api.post<ApiResponse<string>>('/getotp', {
        type: eActions.CHANGE_PHONE,
        phone: phone,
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

  const onSubmitChangPhone = async () => {
    const t = formChangePhone.getValues();
    try {
      const res = await api.post<AipServerUpdateInfoResponse>(
        '/me/changephone',
        {
          phone: t.phone,
          OtpOld: t.d2,
          OtpNew: t.d1,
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
        formChangePhone.reset();
        setOpenChangePhone(false);
        await update({
          user: res.data,
        });
        setUserInfo({
          ...userInfo,
          fullName: userInfo?.fullName,
          phone: t.phone,
        });
      }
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

  const onSelectChar = (v: string) => {
    const chars = userInfo?.charList?.filter((s) => s.charName === v);
    if (chars && chars.length > 0) setCharSelect(chars[0]);
  };

  return (
    <>
      <div className="mt-10 flex flex-col h-full rounded-md py-4 w-full mx-auto sm:px-4 space-y-4">
        {userInfo?.verifyStatus !== 1 ? (
          <div className="flex flex-col items-center w-full gap-6">
            <Alert variant="warning" close={true}>
              <AlertIcon>
                <RiNotificationFill />
              </AlertIcon>
              <AlertTitle>
                Tài khoản chưa xác minh số điện thoại, vui lòng xác minh để được
                sử dụng các tính năng.
              </AlertTitle>
              <AlertToolbar>
                <Button
                  variant="inverse"
                  mode="link"
                  underlined="solid"
                  size="sm"
                  className="flex mt-0.5"
                  onClick={handlerOpenUpdateInfo}
                >
                  Cập nhật
                </Button>
              </AlertToolbar>
            </Alert>
          </div>
        ) : null}
        <div className="bg-orange-600 text-white p-4 rounded-t-md flex items-center gap-4">
          {/* Icon */}
          <div className="w-12 h-12 bg-orange-700 rounded-md flex items-center justify-center">
            {/* Icon bạn muốn đặt gì thì nhét vào đây */}
            <ListCheckIcon className="text-2xl" />
          </div>

          {/* Text */}
          <div>
            <h1 className="text-xl font-semibold">Thông Tin Tài khoản</h1>
          </div>
        </div>
        <div className="w-full bg-gray-100 space-y-4">
          <div className="mx-auto grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-2 lg:grid-cols-2 lg:gap-4">
            <div className="bg-white shadow text-center">
              <div className="bg-orange-600 text-white gap-2 px-2">
                <div className="h-12 flex items-center justify-between">
                  <div className="flex items-center">
                    <User />
                    <h1 className="text-lg font-semibold">Thông Tin Cá Nhân</h1>
                  </div>
                  <div>
                    {userInfo?.verifyStatus !== 1 ? (
                      <Button className="" onClick={handlerOpenUpdateInfo}>
                        Cập nhật
                      </Button>
                    ) : (
                      <></>
                    )}
                  </div>
                </div>
              </div>
              <Table className="w-full">
                <TableBody>
                  <TableRow className="*:border-border hover:bg-transparent [&>:not(:last-child)]:border-r">
                    <TableCell className="bg-muted/50 py-2 font-medium w-1/2">
                      Họ Tên
                    </TableCell>
                    <TableCell className="py-2">
                      {userInfo?.fullName || 'Chưa cập nhật'}
                    </TableCell>
                  </TableRow>
                  <TableRow className="*:border-border hover:bg-transparent [&>:not(:last-child)]:border-r">
                    <TableCell className="bg-muted/50 py-2 font-medium">
                      Số điện thoại
                    </TableCell>
                    <TableCell className="py-2">
                      <p>
                        {userInfo?.phone?.replace(
                          /^(\d{3})(\d)(\d+)$/,
                          '$1*****',
                        ) || 'Chưa cập nhật'}{' '}
                        {userInfo?.verifyStatus === 1 ? (
                          <Button
                            onClick={onHandlerOpenChangePhone}
                            mode="link"
                          >
                            Thay đổi
                          </Button>
                        ) : (
                          <></>
                        )}
                      </p>
                    </TableCell>
                  </TableRow>
                  <TableRow className="*:border-border hover:bg-transparent [&>:not(:last-child)]:border-r">
                    <TableCell className="bg-muted/50 py-2 font-medium">
                      Ngày sinh
                    </TableCell>
                    <TableCell className="py-2">
                      {userInfo?.birthDay
                        ? format(userInfo?.birthDay, 'dd/MM/yyyy')
                        : 'Chưa cập nhật'}
                    </TableCell>
                  </TableRow>
                  <TableRow className="*:border-border hover:bg-transparent [&>:not(:last-child)]:border-r">
                    <TableCell className="bg-muted/50 py-2 font-medium">
                      Câu hỏi bí mật
                    </TableCell>
                    <TableCell className="py-2">
                      <p>*****</p>
                    </TableCell>
                  </TableRow>

                  <TableRow className="*:border-border hover:bg-transparent [&>:not(:last-child)]:border-r">
                    <TableCell className="bg-muted/50 py-2 font-medium">
                      Trạng thái
                    </TableCell>
                    <TableCell className="py-2">
                      <Badge
                        variant={
                          userInfo?.verifyStatus === 1 ? 'primary' : 'warning'
                        }
                      >
                        {userInfo?.verifyStatus === 1
                          ? 'Đã xác thực'
                          : 'Chưa xác thực'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                  <TableRow
                    style={{ height: '32px' }}
                    className="*:border-border hover:bg-transparent [&>:not(:last-child)]:border-r"
                  >
                    <TableCell className="bg-muted/50 py-2 font-medium"></TableCell>
                    <TableCell className="py-2"></TableCell>
                  </TableRow>
                  <TableRow
                    style={{ height: '32px' }}
                    className="*:border-border hover:bg-transparent [&>:not(:last-child)]:border-r"
                  >
                    <TableCell className="bg-muted/50 py-2 font-medium"></TableCell>
                    <TableCell className="py-2"></TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            <div className="bg-white shadow text-center">
              <div className="bg-orange-600 text-white flex items-center gap-1">
                <div className="mx-1  h-12 flex items-center justify-center">
                  <Info />
                </div>
                <div>
                  <h1 className="text-lg font-semibold">Thông Tin Tài khoản</h1>
                </div>
              </div>
              <Table className="w-full">
                <TableBody>
                  <TableRow className="*:border-border hover:bg-transparent [&>:not(:last-child)]:border-r">
                    <TableCell className="bg-muted/50 py-2 font-medium w-1/2">
                      Tài khoản
                    </TableCell>
                    <TableCell className="py-2">{username || ''}</TableCell>
                  </TableRow>
                  <TableRow className="*:border-border hover:bg-transparent [&>:not(:last-child)]:border-r">
                    <TableCell className="bg-muted/50 py-2 font-medium w-1/2">
                      Nhân vật
                    </TableCell>
                    <TableCell className="py-2">
                      {userInfo?.charList?.length ? (
                        <Select onValueChange={onSelectChar}>
                          <SelectTrigger>
                            <SelectValue placeholder="Chọn nhân vật" />
                          </SelectTrigger>
                          <SelectContent>
                            {userInfo.charList.map((v) => (
                              <SelectItem key={v.charName} value={v.charName}>
                                {v.charName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      ) : (
                        'Chưa có nhân vật'
                      )}
                    </TableCell>
                  </TableRow>
                  <TableRow className="*:border-border hover:bg-transparent [&>:not(:last-child)]:border-r">
                    <TableCell className="bg-muted/50 py-2 font-medium">
                      Mật khẩu cấp 1
                    </TableCell>
                    <TableCell className="py-2">
                      <Button
                        disabled={userInfo?.verifyStatus !== 1}
                        mode="link"
                      >
                        <Link
                          href="#"
                          onClick={openChangePasswordModal}
                          className="text-orange-500"
                        >
                          Đổi mật khẩu
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow className="*:border-border hover:bg-transparent [&>:not(:last-child)]:border-r">
                    <TableCell className="bg-muted/50 py-2 font-medium">
                      Mật khẩu cấp 2
                    </TableCell>
                    <TableCell className="py-2">
                      <a className="text-orange-500"> Tính năng chưa mở </a>
                    </TableCell>
                  </TableRow>
                  <TableRow className="*:border-border hover:bg-transparent [&>:not(:last-child)]:border-r">
                    <TableCell className="bg-muted/50 py-2 font-medium">
                      Vip
                    </TableCell>
                    <TableCell className="py-2">
                      {userInfo?.vippoint || 0}
                    </TableCell>
                  </TableRow>
                  <TableRow className="*:border-border hover:bg-transparent [&>:not(:last-child)]:border-r">
                    <TableCell className="bg-muted/50 py-2 font-medium">
                      Tổng KNB
                    </TableCell>
                    <TableCell className="py-2">
                      {charSelected?.knb || 0}
                    </TableCell>
                  </TableRow>
                  <TableRow className="*:border-border hover:bg-transparent [&>:not(:last-child)]:border-r">
                    <TableCell className="bg-muted/50 py-2 font-medium">
                      Đăng nhập gần đây
                    </TableCell>
                    <TableCell className="py-2">
                      {format(userInfo?.lastlogin || new Date(), 'dd/MM/yyyy')}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>

            <div className="bg-white shadow text-center">
              <div className="bg-orange-600 text-white flex items-center gap-1">
                <div className="mx-1 h-12 flex items-center justify-center">
                  <Trash />
                </div>
                <div>
                  <h1 className="text-lg font-semibold">Xóa Tài Khoản</h1>
                </div>
              </div>
              <div className="w-full h-24  p-2">
                <div className="flex flex-row justify-between justify-items-center">
                  <div>
                    <p>Xóa tất cả thông tin của bạn và các kênh đăng nhập</p>
                  </div>
                  <div>
                    <Button
                      onClick={handleDeleteAccount}
                      disabled={userInfo?.verifyStatus !== 1}
                      size="lg"
                      variant="destructive"
                    >
                      Xóa
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={openEditModal} onOpenChange={setOpenEditModal}>
        <DialogContent
          className="sm:max-w-md"
          dir={direction}
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
        >
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <DialogHeader>
                <DialogTitle>Đổi mật khẩu</DialogTitle>
                <DialogDescription>Đổi mật khẩu cấp 1</DialogDescription>
              </DialogHeader>
              <DialogBody className="space-y-5">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mật khẩu mới:</FormLabel>
                      <FormControl>
                        <InputWrapper className="h-12">
                          <Input
                            size="lg"
                            type={showNewPassword ? 'text' : 'password'}
                            placeholder="Nhập mật khẩu"
                            {...field}
                          />

                          {showNewPassword ? (
                            <Button
                              type="button"
                              onClick={() => setShowNewPassword(false)}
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
                              onClick={() => setShowNewPassword(true)}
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
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nhập lại mật khẩu mới:</FormLabel>
                      <FormControl>
                        <InputWrapper className="h-12">
                          <Input
                            size="lg"
                            type={showRepPassword ? 'text' : 'password'}
                            placeholder="Nhập lại mật khẩu mới"
                            {...field}
                          />

                          {showRepPassword ? (
                            <Button
                              type="button"
                              onClick={() => setShowRepPassword(false)}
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
                              onClick={() => setShowRepPassword(true)}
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
                  control={form.control}
                  name="oldPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mật khẩu cũ:</FormLabel>
                      <FormControl>
                        <InputWrapper className="h-12">
                          <Input
                            size="lg"
                            type={showPassword ? 'text' : 'password'}
                            placeholder="Nhập mật khẩu cũ"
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
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="d1"
                  render={({ field }) => (
                    <FormItem>
                      <div>
                        <FormLabel>Otp: </FormLabel>
                        <Button
                          type="button"
                          mode="link"
                          underline="solid"
                          asChild
                          onClick={() => {
                            getOtp();
                          }}
                        >
                          <p>Lấy Mã Otp Zalo</p>
                        </Button>
                        <p className="text-xs">
                          Vui lòng bấm vào Lấy Mã, để lấy mã otp.
                        </p>
                      </div>
                      <FormControl>
                        <Input placeholder="Nhập mã otp" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DialogBody>
              <DialogFooter>
                <Button disabled={isSubmit} type="submit">
                  {isSubmit ? (
                    <LoaderCircleIcon className="animate-spin size-4" />
                  ) : null}
                  {isSubmit ? 'Đang cập nhật...' : 'Cập nhật'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* update info */}

      <Dialog open={openUpdateInfo} onOpenChange={setOpenUpdateInfo}>
        <DialogContent
          className="sm:max-w-md"
          dir={direction}
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
        >
          <Form {...formUpdateInfo}>
            <form onSubmit={formUpdateInfo.handleSubmit(onSubmitUpdateInfo)}>
              <DialogHeader>
                <DialogTitle>Cập nhật thông tin</DialogTitle>
                <DialogDescription></DialogDescription>
              </DialogHeader>
              <DialogBody className="space-y-5">
                <FormField
                  control={formUpdateInfo.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Họ và Tên:</FormLabel>
                      <FormControl>
                        <Input
                          size="md"
                          placeholder="Nhập họ và tên"
                          {...field}
                        />
                      </FormControl>
                      <FormDescription></FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={formUpdateInfo.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Số điện thoại:</FormLabel>
                      <FormControl>
                        <Input
                          size="md"
                          placeholder="Nhập số điện thoại"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={formUpdateInfo.control}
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
                            onChange={(e) =>
                              field.onChange(formatDate(e.target.value))
                            }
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
                  control={formUpdateInfo.control}
                  name="d1"
                  render={({ field }) => (
                    <FormItem>
                      <div>
                        <FormLabel>Otp: </FormLabel>
                        <Button
                          mode="link"
                          underline="solid"
                          asChild
                          onClick={() => {
                            getOtp();
                          }}
                        >
                          <p>Lấy Mã Otp Zalo</p>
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
              </DialogBody>
              <DialogFooter>
                <Button disabled={isSubmit} type="submit">
                  {isSubmit ? (
                    <LoaderCircleIcon className="animate-spin size-4" />
                  ) : null}
                  {isSubmit ? 'Đang cập nhật...' : 'Cập nhật'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* xóa tài khoản */}
      <Dialog open={openDeleteModal} onOpenChange={setOpenDeleteModal}>
        <DialogContent
          className="sm:max-w-md"
          dir={direction}
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
        >
          <Form {...formDeleteAccount}>
            <form
              onSubmit={formDeleteAccount.handleSubmit(onSubmitDeleteAccount)}
            >
              <DialogHeader>
                <DialogTitle>Xóa Tài Khoản</DialogTitle>
                <DialogDescription></DialogDescription>
              </DialogHeader>
              <DialogBody className="space-y-5">
                <FormField
                  control={formDeleteAccount.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mật khẩu:</FormLabel>
                      <FormControl>
                        <InputWrapper className="h-12">
                          <Input
                            size="lg"
                            type={showNewPassword ? 'text' : 'password'}
                            placeholder="Nhập mật khẩu"
                            {...field}
                          />

                          {showNewPassword ? (
                            <Button
                              type="button"
                              onClick={() => setShowNewPassword(false)}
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
                              onClick={() => setShowNewPassword(true)}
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
                  control={formDeleteAccount.control}
                  name="d1"
                  render={({ field }) => (
                    <FormItem>
                      <div>
                        <FormLabel>Otp: </FormLabel>
                        <Button
                          type="button"
                          mode="link"
                          underline="solid"
                          asChild
                          onClick={() => {
                            getOtp();
                          }}
                        >
                          <p>Lấy Mã Otp Zalo</p>
                        </Button>
                        <p className="text-xs">
                          Vui lòng bấm vào Lấy Mã, để lấy mã otp.
                        </p>
                      </div>
                      <FormControl>
                        <Input placeholder="Nhập mã otp" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DialogBody>
              <DialogFooter>
                <Button disabled={isSubmit} type="submit">
                  {isSubmit ? (
                    <LoaderCircleIcon className="animate-spin size-4" />
                  ) : null}
                  {isSubmit ? 'Đang xóa tài khoản ...' : 'Xóa tài khoản'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog open={openChangePhone} onOpenChange={setOpenChangePhone}>
        <DialogContent
          className="sm:max-w-md"
          dir={direction}
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
        >
          <Form {...formChangePhone}>
            <form onSubmit={formChangePhone.handleSubmit(onSubmitChangPhone)}>
              <DialogHeader>
                <DialogTitle>Thay Đổi Số Điện Thoại</DialogTitle>
                <DialogDescription></DialogDescription>
              </DialogHeader>
              <DialogBody className="space-y-5">
                <FormField
                  control={formChangePhone.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <div>
                        <FormLabel>Số điện thoại mới: </FormLabel>
                        <Button
                          type="button"
                          mode="link"
                          underline="solid"
                          asChild
                          onClick={() => {
                            getChangePhoneOtp();
                          }}
                        >
                          <p>Lấy Mã Otp Zalo</p>
                        </Button>
                        <p className="text-xs">
                          Vui lòng bấm vào Lấy Mã, để lấy mã otp.
                        </p>
                      </div>

                      <FormControl>
                        <Input
                          size="md"
                          placeholder="Nhập số điện mới"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={formChangePhone.control}
                  name="d1"
                  render={({ field }) => (
                    <FormItem>
                      <div>
                        <FormLabel>Otp sdt mới: </FormLabel>
                      </div>
                      <FormControl>
                        <Input
                          size="md"
                          placeholder="Nhập mã otp sdt mới"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={formChangePhone.control}
                  name="d2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Otp sdt cũ: </FormLabel>
                      <FormControl>
                        <Input
                          size="md"
                          placeholder="Nhập mã otp sdt cũ"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DialogBody>
              <DialogFooter>
                <Button disabled={isSubmit} type="submit">
                  {isSubmit ? (
                    <LoaderCircleIcon className="animate-spin size-4" />
                  ) : null}
                  {isSubmit ? 'Đang cập nhật...' : 'Cập nhật'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  );
}
