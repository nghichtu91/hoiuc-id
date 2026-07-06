'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useDirection } from '@radix-ui/react-direction';
import { RiCheckboxCircleFill } from '@remixicon/react';
import {
  ColumnDef,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  PaginationState,
  Row,
  useReactTable,
} from '@tanstack/react-table';
import axios, { AxiosError } from 'axios';
import { addDays, endOfDay, format, startOfDay } from 'date-fns';
import { vi as vifns } from 'date-fns/locale';
import {
  BookUser,
  Calendar as CalendarIcon,
  LoaderCircleIcon,
  TrashIcon,
} from 'lucide-react';
import { vi } from 'react-day-picker/locale';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { ApiResponse } from '@/types/api';
import { IOrder, IOrderUpdate, PaymentStats } from '@/types/order';
import { IPagination } from '@/types/pagination';
import { UserRole } from '@/types/user';
import api from '@/lib/axiosInstance';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Card,
  CardFooter,
  CardHeader,
  CardTable,
  CardTitle,
} from '@/components/ui/card';
import { DataGrid } from '@/components/ui/data-grid';
import { DataGridColumnHeader } from '@/components/ui/data-grid-column-header';
import { DataGridPagination } from '@/components/ui/data-grid-pagination';
import { DataGridTable } from '@/components/ui/data-grid-table';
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';

type OrdersPageProps = { role?: string };
const OrdersPage: React.FC<OrdersPageProps> = ({ role }) => {
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: 12,
  });
  const [selectedUser, setselectedUser] = useState<Row<IOrder>>();
  const [isLoading, setIsLoading] = useState(true);
  const [pageper, setPageper] = useState<IPagination<IOrder>>({
    total: 0,
    limit: 12,
    page: 1,
    pages: [],
  });
  const [isStatsLoading, setStatsIsLoading] = useState(true);
  const [isSubmit, setIsSubmit] = useState(false);

  const [paymentStats, setPaymentStats] = useState<PaymentStats>({
    todayPayment: 0,
    totalPayment: 0,
    totalVnd: 0,
    totalValue: 0,
  });

  const [appliedFilters, setAppliedFilters] = useState<{
    q?: string;
    rangeDate?: { from?: string; to?: string };
  } | null>({ q: '', rangeDate: { from: '', to: '' } });

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const res = await api.get<ApiResponse<IPagination<IOrder>>>('/orders', {
          params: {
            limit: pagination.pageSize,
            page: pagination.pageIndex + 1,
            p: appliedFilters?.q,
            from: appliedFilters?.rangeDate?.from,
            to: appliedFilters?.rangeDate?.to,
          },
        });

        if (res.data.data) {
          setPageper(res.data.data);
        }
        setIsLoading(false);
      } catch (err) {
        if (axios.isAxiosError(err)) {
          const axiosError = err as AxiosError;
          console.log(axiosError.message);
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [
    pagination.pageIndex,
    pagination.pageSize,
    appliedFilters?.q,
    appliedFilters?.rangeDate?.from,
    appliedFilters?.rangeDate?.to,
  ]);

  useEffect(() => {
    const fetchPaymentStats = async () => {
      setStatsIsLoading(true);
      try {
        const res = await api.get<ApiResponse<PaymentStats>>('/orders/stats', {
          params: {},
        });

        if (res.data.data) {
          setPaymentStats(res.data.data);
        }
        setStatsIsLoading(false);
      } catch (err) {
        if (axios.isAxiosError(err)) {
          const axiosError = err as AxiosError;
          console.log(axiosError.message);
        }
        setStatsIsLoading(false);
      } finally {
        setStatsIsLoading(false);
      }
    };
    fetchPaymentStats();
  }, []);

  const updateUserInPage = (updatedOrder: IOrder) => {
    setPageper((prev) => ({
      ...prev,
      pages: prev.pages.map((user) =>
        user.id === updatedOrder.id ? { ...user, ...updatedOrder } : user,
      ),
    }));
  };

  const [openEditModal, setOpenEditModal] = useState(false);

  const FormSchema = z.object({
    username: z
      .string()
      .regex(/^[a-zA-Z0-9]+$/, 'Tải khoản chỉ nhập ký tự và số')
      .min(6, 'Vui lòng nhập tài khoản')
      .max(32, 'Nhập tối đa 32 ký tự')
      .readonly()
      .optional(),
    email: z
      .string()
      .email({ message: 'Vui lòng nhập vào địa chỉ email' })
      .optional(),
    password: z
      .string()
      .optional()
      .refine((val) => !val || (val.length >= 8 && val.length <= 32), {
        message: 'Mật khẩu phải từ 3 đến 32 ký tự nếu được nhập',
      }),
    phone: z.string().optional(),
    balance: z
      .string({ required_error: 'Vui lòng nhập số xu.' })
      .regex(/^[-]?\d+$/, 'Chỉ được nhập số')
      .optional(),
    promotion: z
      .string({ required_error: 'Vui lòng nhập' })
      .regex(/^\d+$/, 'Chỉ được nhập số')
      .optional(),
  });

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    mode: 'onSubmit',
  });

  const columns = useMemo<ColumnDef<IOrder>[]>(
    () => [
      {
        accessorKey: 'accountGot',
        id: 'accountGot',
        header: ({ column }) => (
          <DataGridColumnHeader
            title="Tài khoản nhận"
            visibility={true}
            column={column}
          />
        ),
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-3">
              <div className="space-y-px">
                <div className="font-medium text-foreground">
                  {row.original.username}
                </div>
              </div>
            </div>
          );
        },

        enableSorting: false,
        enableHiding: false,
        enableResizing: true,
        meta: {
          skeleton: <Skeleton className="w-16 h-7" />,
        },
      },
      {
        accessorKey: 'balance',
        id: 'balance',
        header: ({ column }) => (
          <DataGridColumnHeader
            title="Số xu"
            visibility={true}
            column={column}
          />
        ),
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-1.5">
              <div className="font-medium text-foreground">
                {row.original.balance}
              </div>
            </div>
          );
        },
        size: 100,
        meta: {
          headerClassName: '',
          cellClassName: 'text-start',
          skeleton: <Skeleton className="w-16 h-7" />,
        },
        enableSorting: false,
        enableHiding: true,
        enableResizing: true,
      },
      {
        accessorKey: 'promotion',
        id: 'promotion',
        header: ({ column }) => (
          <DataGridColumnHeader
            title="Số xu khuyến mãi"
            visibility={true}
            column={column}
          />
        ),
        cell: ({ row }) => {
          return (
            <div className="flex items-center gap-1.5">
              <div className="font-medium text-foreground">
                {row.original.promotion}
              </div>
            </div>
          );
        },
        size: 200,
        meta: {
          headerClassName: '',
          cellClassName: 'text-start',
          skeleton: <Skeleton className="w-16 h-7" />,
        },
        enableSorting: false,
        enableHiding: true,
        enableResizing: true,
      },
      {
        accessorKey: 'nameCreateBy',
        id: 'nameCreateBy',
        header: ({ column }) => (
          <DataGridColumnHeader
            title="Được tạo bởi"
            visibility={true}
            column={column}
          />
        ),
        cell: ({ row }) => {
          return (
            <div className="space-y-0.5">
              <div className="text-muted-foreground">
                <span className="text-red-50">{row.original.nameCreateBy}</span>
              </div>
            </div>
          );
        },
        meta: {
          headerClassName: '',
          cellClassName: 'text-start',
        },
        enableSorting: false,
        enableHiding: false,
        enableResizing: true,
      },
      {
        accessorKey: 'note',
        id: 'note',
        header: ({ column }) => (
          <DataGridColumnHeader
            title="Thông tin giao dịch"
            visibility={true}
            column={column}
          />
        ),
        cell: ({ row }) => {
          return (
            <div className="space-y-0.5">
              <div className="font-medium text-foreground">
                {row.original.note}
              </div>
            </div>
          );
        },
        meta: {
          headerClassName: '',
          cellClassName: 'text-start',
        },
        enableSorting: false,
        enableHiding: false,
        enableResizing: true,
      },
      {
        accessorKey: 'createdAt',
        id: 'createdAt',
        header: ({ column }) => (
          <DataGridColumnHeader
            title="Ngày tạo"
            visibility={true}
            column={column}
          />
        ),
        cell: ({ row }) => {
          return (
            <div className="space-y-0.5">
              <div className="font-medium text-foreground">
                {row.original?.createdAt
                  ? format(row.original?.createdAt, 'k:m:s - Sdd LLLL, y', {
                      locale: vi,
                    })
                  : ''}
              </div>
            </div>
          );
        },
        meta: {
          headerClassName: '',
          cellClassName: 'text-start',
        },
        enableSorting: false,
        enableHiding: false,
        enableResizing: true,
      },
    ],
    [],
  );

  const table = useReactTable({
    columns,
    data: pageper.pages,
    pageCount: Math.ceil((pageper.total || 0) / pageper.limit),
    getRowId: (row: IOrder) => row.id,
    state: {
      pagination,
    },
    manualPagination: true,
    columnResizeMode: 'onChange',
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const direction = useDirection();
  const updateUser = async (user?: string, params?: unknown) => {
    try {
      const { data } = await api.post<ApiResponse<IOrderUpdate>>(
        `/accounts/${user}`,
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
      setselectedUser(undefined);
      const userUpdated = data.data as IOrder;
      if (user) {
        updateUserInPage({ ...userUpdated, id: user });
      }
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
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(
          error.response?.data.message || 'Error while updating user',
        );
      } else {
        toast.error('Error while updating user');
      }
    } finally {
      setIsSubmit(false);
    }
  };
  function onSubmit() {
    setIsSubmit(true);
    const dirtyFields = form.formState.dirtyFields;
    const values = form.getValues();
    // Tạo object chỉ chứa các field đã thay đổi
    const changedData = Object.keys(dirtyFields).reduce(
      (acc, key) => {
        const typedKey = key as keyof typeof values;
        acc[typedKey] = values[typedKey];
        return acc;
      },
      {} as Partial<z.infer<typeof FormSchema>>,
    );
    updateUser(selectedUser?.original.id, changedData);
  }

  const handleClearSearch = () => {
    searchform.reset();
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    setAppliedFilters({ q: '', rangeDate: { from: '', to: '' } });
  };

  const updating = isSubmit || !form.formState.isDirty;
  const SearchFormSchema = z.object({
    q: z.string().optional(),
    rangeDate: z
      .object({
        from: z.string().optional(),
        to: z.string().optional(),
      })
      .optional()
      .refine(
        (val) =>
          !val ||
          (!val.from && !val.to) ||
          (val.from &&
            val.to &&
            !isNaN(Date.parse(val.from)) &&
            !isNaN(Date.parse(val.to))),
        {
          message: 'Please select a valid date range.',
          path: ['rangeDate'],
        },
      ),
  });

  const searchform = useForm<z.infer<typeof SearchFormSchema>>({
    resolver: zodResolver(SearchFormSchema),
    mode: 'onSubmit',
    defaultValues: {
      q: '',
      rangeDate: { from: '', to: '' },
    },
  });

  const handlerSearch = () => {
    const values = searchform.getValues();
    if (values?.q || values.rangeDate) {
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
      setAppliedFilters(Object.assign(values));
    }
  };
  if (role != UserRole.ADMIN) {
    return <div className="bg-gray-100 rounded-md"></div>;
  }
  return (
    <div className="bg-gray-100 rounded-md">
      <div className="bg-white p-4 rounded-t-md flex items-center gap-4">
        {/* Icon */}
        <div className="w-12 h-12 bg-green-700 rounded-md flex items-center justify-center">
          {/* Icon bạn muốn đặt gì thì nhét vào đây */}
          <span className="text-2xl">🎮</span>
        </div>

        {/* Text */}
        <div>
          <h1 className="text-xl font-semibold">
            Tool Quản Lý Thông Tin Dữ Liệu Giao Dịch
          </h1>
          <p className="text-sm opacity-90">
            Hệ thống quản lý và theo dõi các thông tin chi tiết giao dịch
          </p>
        </div>
      </div>

      <div className="w-full bg-white p-4 my-4 rounded-xl ">
        <Form {...searchform}>
          <form
            className="mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-center md:items-end"
            onSubmit={searchform.handleSubmit(handlerSearch)}
          >
            <FormField
              control={searchform.control}
              name="q"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Tìm kiếm:</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input
                        placeholder="Tài khoản nhận, tài khoản tạo..."
                        {...field}
                      />
                    </div>
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={searchform.control}
              name="rangeDate"
              render={({ field }) => (
                <FormItem className="col-span-1s">
                  <FormLabel>Ngày giờ:</FormLabel>
                  <FormControl>
                    <Popover>
                      <PopoverTrigger asChild>
                        <div className="relative">
                          <Button
                            type="button"
                            variant="outline"
                            mode="input"
                            placeholder={!field.value?.from && !field.value?.to}
                            className="w-full"
                          >
                            <CalendarIcon />
                            {field.value?.from ? (
                              field.value.to ? (
                                `${format(new Date(field.value.from), 'dd MMMM, yyyy', { locale: vifns })} - ${format(new Date(field.value.to), 'dd MMMM, yyyy', { locale: vifns })}`
                              ) : (
                                format(
                                  new Date(field.value.from),
                                  'dd MMMM, yyyy',
                                  { locale: vifns },
                                )
                              )
                            ) : (
                              <span>Chọn ngày tìm kiếm</span>
                            )}
                          </Button>
                        </div>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          locale={vi}
                          disabled={{ after: addDays(new Date(), 1) }}
                          timeZone="Asia/Bangkok"
                          mode="range"
                          showOutsideDays={false}
                          selected={
                            field.value?.from && field.value?.to
                              ? {
                                  from: new Date(field.value.from),
                                  to: new Date(field.value.to),
                                }
                              : undefined
                          }
                          onSelect={(range) =>
                            searchform.setValue(
                              'rangeDate',
                              {
                                from: range?.from
                                  ? startOfDay(range?.from).toISOString()
                                  : '',
                                to: range?.to
                                  ? endOfDay(range?.to).toISOString()
                                  : '',
                              },
                              { shouldValidate: true, shouldDirty: true },
                            )
                          }
                          max={31}
                          numberOfMonths={2}
                          autoFocus
                        />
                      </PopoverContent>
                    </Popover>
                  </FormControl>
                </FormItem>
              )}
            />

            <FormItem className="flex flex-col">
              <div className="flex gap-2 items-center">
                <Button
                  disabled={isLoading}
                  variant="primary"
                  type="submit"
                  className="w-24"
                >
                  Lọc
                </Button>
                {searchform.formState.isDirty && (
                  <Button
                    type="reset"
                    variant="destructive"
                    onClick={handleClearSearch}
                  >
                    <TrashIcon /> Xóa
                  </Button>
                )}
              </div>
            </FormItem>
          </form>
        </Form>
      </div>
      {role == UserRole.ADMIN ? (
        <div className="w-full bg-gray-100  my-4 rounded-xl">
          <div className="mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-xl shadow p-4 text-center">
              <Skeleton hidden={!isStatsLoading} className=" h-9" />
              <p
                hidden={isStatsLoading}
                className="text-3xl font-bold text-green-600"
              >
                {paymentStats.totalPayment}
              </p>
              <p className="text-gray-600 mt-1">Tổng giao dịch </p>
            </div>
            <div className="bg-white rounded-xl shadow p-4 text-center">
              <Skeleton hidden={!isStatsLoading} className=" h-9" />
              <p
                hidden={isStatsLoading}
                className="text-3xl font-bold text-green-600"
              >
                {paymentStats.totalVnd.toLocaleString('vi-VN')}
              </p>
              <p className="text-gray-600 mt-1">Tổng doanh thu</p>
            </div>
            <div className="bg-white rounded-xl shadow p-4 text-center">
              <Skeleton hidden={!isStatsLoading} className=" h-9" />
              <p
                hidden={isStatsLoading}
                className="text-3xl font-bold text-green-600"
              >
                {paymentStats.todayPayment}
              </p>
              <p className="text-gray-600 mt-1">Hôm nay</p>
            </div>
            <div className="bg-white rounded-xl shadow p-4 text-center">
              <Skeleton hidden={!isStatsLoading} className=" h-9" />
              <p
                hidden={isStatsLoading}
                className="text-3xl font-bold text-green-600"
              >
                {paymentStats.totalValue.toLocaleString('vi-VN')}
              </p>
              <p className="text-gray-600 mt-1">Tổng Xu</p>
            </div>
          </div>
        </div>
      ) : (
        <></>
      )}
      <div className="w-full  pb-4 ">
        <DataGrid
          table={table}
          recordCount={pageper.total}
          isLoading={isLoading}
          loadingMessage="Đang tải dánh sách"
          emptyMessage="Không có dữ liệu nào được tìm thấy"
          tableLayout={{
            columnsPinnable: false,
            columnsMovable: false,
            columnsVisibility: true,
            width: 'auto',
          }}
        >
          <Card>
            <CardHeader>
              <CardTitle>
                <div className="flex items-center gap-1">
                  <BookUser />
                  <p>Danh sách giao dịch</p>
                </div>
              </CardTitle>
            </CardHeader>
            <CardTable>
              <ScrollArea>
                <DataGridTable />
                <ScrollBar orientation="horizontal" />
              </ScrollArea>
            </CardTable>
            <CardFooter>
              <DataGridPagination
                moreLimit={12}
                info="{from} - {to}"
                sizes={[12, 20, 50]}
              />
            </CardFooter>
          </Card>
        </DataGrid>
      </div>
      {/* Chỉnh sửa thông tin nhân vật */}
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
                <DialogTitle>
                  Chỉnh sửa tài khoản {selectedUser?.original.accountGot}
                </DialogTitle>
                <DialogDescription>
                  Chỉnh sử thông tin tài khoản
                </DialogDescription>
              </DialogHeader>
              <DialogBody className="space-y-5">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tài khoản:</FormLabel>
                      <FormControl>
                        <Input disabled placeholder="Tài khoản" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email:</FormLabel>
                      <FormControl>
                        <Input placeholder="Địa chỉ email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mật khẩu:</FormLabel>
                      <FormControl>
                        <Input placeholder="Mật khẩu" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Số điện thoại:</FormLabel>
                      <FormControl>
                        <Input placeholder="Số điện thoại" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </DialogBody>
              <DialogFooter>
                <Button disabled={updating} type="submit">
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
    </div>
  );
};

export default OrdersPage;
