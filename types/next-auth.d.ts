// eslint-disable-next-line @typescript-eslint/no-unused-vars
import NextAuth from 'next-auth';
import NextAuth, { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    accessToken: string;
    error?: 'RefreshTokenExpired' | 'RefreshAccessTokenError';
    user: {
      userName: string;
      accountId: number;
      role: string;
      verifyStatus: number;
      email: string;
      charList: MyChar[];
      vipLevel: number;
      totalGold: number;
      totalMoney: number;
      lastLoginDate: string;
      accessToken: string;
      refreshToken: string;
      role: string;
      realName: string;
      phoneNumber: string;
      birthDay: string;
    } & DefaultSession['user'];
  }

  interface User {
    result: number;
    accountId: number;
    userName: string;
    realName: string;
    phoneNumber: string;
    birthDay: string;
    secretQuestion: string;
    verifyStatus: number;
    email: string;
    idNum: string;
    charList: MyChar[];
    vipLevel: number;
    totalGold: number;
    totalMoney: number;
    lastLoginDate: string;
    accessToken: string;
    refreshToken: string;
    accessTokenExpiresAtUtc: string;
    refreshTokenExpiresAtUtc: string;
    isSuccess: boolean;
    code: string;
    message: string;
    role: string;
  }
}

declare module 'next-auth/jwt' {
  /** * Cấu trúc mã hóa lưu trong Cookie mã hóa JWT của Next-Auth
   */
  interface JWT {
    accessToken: string;
    refreshToken: string;
    accessTokenExpires: number; // Lưu dạng số (timestamp miliseconds)
    refreshTokenExpires: number; // Lưu dạng số (timestamp miliseconds)
    userName: string;
    accountId: number;
    role: string;
    error?: 'RefreshTokenExpired' | 'RefreshAccessTokenError';
    accountId: number;
    userName: string;
    realName: string;
    phoneNumber: string;
    birthDay: string;
    secretQuestion: string;
    verifyStatus: number;
    email: string;
    idNum: string;
    charList: MyChar[];
    vipLevel: number;
    totalGold: number;
    totalMoney: number;
    lastLoginDate: string;
  }
}
