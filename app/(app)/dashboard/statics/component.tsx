'use client';

import { useCallback, useEffect, useState } from 'react';
import axios, { AxiosError } from 'axios';
import { addDays, format } from 'date-fns';
import { vi as VID } from 'date-fns/locale/vi';
import { CalendarDays, Calendar as CalendarIcon } from 'lucide-react';
import { DateRange } from 'react-day-picker';
import { vi } from 'react-day-picker/locale';
import { ApiResponse } from '@/types/api';
import { StatResult } from '@/types/order';
import { UserRole } from '@/types/user';
import api from '@/lib/axiosInstance';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Card,
  CardContent,
  CardHeader,
  CardHeading,
  CardTitle,
  CardToolbar,
} from '@/components/ui/card';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

type OrdersPageProps = { role?: string };
const OrdersPage: React.FC<OrdersPageProps> = ({ role }) => {
  const [statsforDays, setStatsforDays] = useState<StatResult>({
    totalBalance: 0,
    totalPromotion: 0,
  });

  const addXuRoles: UserRole[] = [UserRole.ADMIN];

  function canAddXu(role: string): boolean {
    return addXuRoles.includes(role as UserRole);
  }

  const roleCheck = canAddXu(role || UserRole.USER);

  const today = new Date();
  const defaultDate: DateRange = {
    from: addDays(today, -7),
    to: today,
  };
  const [date, setDate] = useState<DateRange | undefined>(defaultDate);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);

  const fetchData = useCallback(
    async (from = addDays(new Date(), -7), to = new Date()) => {
      const start = new Date(from);
      start.setHours(0, 0, 0, 0); // 00:00

      const end = new Date(to);
      end.setHours(23, 59, 59, 999); // 23:59:59.999

      try {
        const res = await api.get<ApiResponse<StatResult>>('/orders/statics', {
          params: {
            p: 'range',
            from: format(start, 'yyyy-MM-dd HH:mm:ss'),
            to: format(end, 'yyyy-MM-dd HH:mm:ss'),
          },
        });

        if (res.data.data) {
          setStatsforDays(res.data.data);
        }
      } catch (err) {
        if (axios.isAxiosError(err)) {
          const axiosError = err as AxiosError;
          console.log(axiosError.message);
        }
      }
    },
    [],
  );

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleApply = () => {
    if (date) {
      fetchData(date.from, date?.to || date.from);
    }
    setIsPopoverOpen(false);
  };

  const handleReset = () => {
    setDate(defaultDate);
    setIsPopoverOpen(false);
  };

  const handleSelect = (selected: DateRange | undefined) => {
    setDate({
      from: selected?.from || undefined,
      to: selected?.to || selected?.from || undefined,
    });
  };

  useEffect(() => {
    document.title = 'Trang logs';
  }, []);

  const dateFromStr = date?.from
    ? format(date?.from, 'dd/LL/y', { locale: VID })
    : '';
  const dateToStr = date?.to
    ? format(date?.to, 'dd/LL/y', { locale: VID })
    : '';

  return (
    <div className="min-h-screen">
      {roleCheck ? (
        <Card className="flex-1">
          <CardHeader>
            <CardHeading>
              <CardTitle>
                Thống kê từ {dateFromStr} - {dateToStr}{' '}
              </CardTitle>
            </CardHeading>
            <CardToolbar>
              <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    mode="input"
                    placeholder={!date?.from && !date?.to}
                    className="w-[250px]"
                  >
                    <CalendarIcon />
                    {date?.from ? (
                      date.to ? (
                        <>
                          {format(date.from, 'LLL dd, y')} -{' '}
                          {format(date.to, 'LLL dd, y')}
                        </>
                      ) : (
                        format(date.from, 'LLL dd, y')
                      )
                    ) : (
                      <span>Chọn ngày</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    timeZone="Asia/Bangkok"
                    autoFocus
                    mode="range"
                    defaultMonth={date?.from}
                    showOutsideDays={false}
                    selected={date}
                    onSelect={handleSelect}
                    numberOfMonths={2}
                    locale={vi}
                    min={1}
                    max={31}
                    disabled={{ after: addDays(today, 1) }}
                  />
                  <div className="flex items-center justify-end gap-1.5 border-t border-border p-3">
                    <Button variant="outline" onClick={handleReset}>
                      Reset
                    </Button>
                    <Button onClick={handleApply}>Chọn</Button>
                  </div>
                </PopoverContent>
              </Popover>
            </CardToolbar>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm text-gray-700">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-blue-500" />
                  <span>Xu</span>
                </div>
                <span className="font-semibold text-blue-600">
                  {statsforDays.totalBalance || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CalendarDays className="w-5 h-5 text-blue-500" />
                  <span>Xu khuyến mãi</span>
                </div>
                <span className="font-semibold text-rose-600">
                  {statsforDays.totalPromotion || 0}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <></>
      )}
    </div>
  );
};

export default OrdersPage;
