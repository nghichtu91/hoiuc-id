/**
 * @description kết quả trả về của page
 * @version 1.0.0.1
 * @author Thanhdev
 * @date 2020-01-19
 * @export
 * @interface IPagination
 */

export interface IPagination<T> {
  page: number;
  limit: number;
  total: number;
  pages: T[];
}

export interface GetPageOptions {
  page?: number;
  limit?: number;
  search?: string;
}

export type GetUserOptions = GetPageOptions & {
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
};

export type GetOrderOptions = GetPageOptions & {
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
  userId?: number;
  createdBy?: string;
  from?: string;
  to?: string;
};

export type UserStasts = {
  total: number;
  todayCount: number;
  inWeekCount: number;
  vipPointCount: number;
};
