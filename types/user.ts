import { MyChar } from './apiRep';

/**
 * @description những field mà thông tin user cần có
 */
export enum UserRole {
  ADMIN = 'admin',
  MOD = 'mod',
  VIEWER = 'viewer',
  USER = 'user',
}

export interface IUser {
  id: string;
  name?: string;
  availability?: 'online' | 'away' | 'busy' | 'offline';
  avatar?: string;
  status?: 'Active' | 'Inactive' | 'Pending' | 'Blocked';
  email?: string;
  role?: UserRole;
  joined?: string;
  balance?: number;
  createdAt?: Date;
  updatedAt?: string;
  phone?: string;
  username?: string;
  password?: string;
  address?: string;
  birthDay?: Date;
  vippoint?: number;
  fullName?: string;
  cccd?: string;
}

/**
 * @description những filed được cập nhật
 */
export type IUserUpdate = {
  promotion?: string;
  note?: string;
  oldPassword?: string;
  otp?: string;
} & Pick<
  IUser,
  'phone' | 'balance' | 'username' | 'password' | 'email' | 'role' | 'vippoint'
>;

export type IUserRegister = { dateOfBirth?: string } & Pick<
  IUser,
  'phone' | 'username' | 'password' | 'email' | 'fullName' | 'cccd' | 'birthDay'
>;

export type IUserReponse = Pick<
  IUser,
  | 'phone'
  | 'username'
  | 'email'
  | 'vippoint'
  | 'address'
  | 'balance'
  | 'birthDay'
  | 'fullName'
> & {
  lastlogin?: string;
  verifyStatus?: number;
  charList?: MyChar[];
};

export interface ErrorResponse {
  error: string;
}

export interface RecaptchaVerifyResponse {
  success: boolean;
  score?: number;
  action?: string;
}
