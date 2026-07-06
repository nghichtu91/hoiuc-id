/**
 * @description thông tin order
 */
export interface IOrder {
  id: string;
  createdAt?: Date;
  updatedAt?: Date;
  balance: number;
  promotion: number;
  /**
   * @description đây là tài khoản nhận tiền
   */
  accountGot: number;
  createBy?: number;
  updateBy?: number;
  nameCreateBy?: string;
  nameUpdateBy?: string;
  note?: string;
  username?: string;
}

export type IOrderCreate = Pick<
  IOrder,
  'balance' | 'accountGot' | 'note' | 'promotion'
>;
export type IOrderUpdate = Pick<
  IOrder,
  'balance' | 'accountGot' | 'note' | 'promotion'
>;

export interface StatWithTotal {
  stats: StatResult[];
  totalAll: {
    totalBalance: number;
    totalPromotion: number;
  };
}

export interface StatResult {
  totalBalance: number;
  totalPromotion: number;
}

export type StatsMode = 'day' | 'month' | 'year' | 'range';
export interface StatDayResult {
  totalBalance: number;
  totalPromotion: number;
}
export interface StatToDayResult {
  today?: StatDayResult;
  thisMonth?: StatDayResult;
  thisYear?: StatDayResult;
  total?: StatDayResult;
}

export type PaymentStats = {
  totalPayment: number;
  totalVnd: number;
  todayPayment: number;
  totalValue: number;
};
