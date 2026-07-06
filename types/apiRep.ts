export enum ECode {
  None = 'NONE',
  OTP_REQUIRED = 'OTP_REQUIRED',
  INVALID_REFRESH_TOKEN = 'INVALID_REFRESH_TOKEN',
}

export type AipServerResponse = {
  isSuccess: boolean;
  code?: ECode;
  message: string;
};

export type BaseApiRegResquest = {
  OtpTxt?: string;
  time: number;
  hash: string;
  ClientIp: string;
};

export type ApiRegResquest = {
  userName: string;
  phoneNumber: string;
  password: string;
  fullName: string;
  birthday: string;
  deviceId?: string;
} & BaseApiRegResquest;

export type ApiLoginResquest = {
  userName: string;
  password: string;
} & BaseApiRegResquest;

export type LoginResponse = {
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
  charList: MyChar[];
};

export type RefreshTokenResponse = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresAtUtc: string;
  refreshTokenExpiresAtUtc: string;
  isSuccess: boolean;
  code: string;
  message: string;
};

export type AipServerUpdateInfoResponse = {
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
  role: string;
} & AipServerResponse;

export enum eActions {
  REGISTER = 'REGISTER',
  OTP_LOGIN = 'OTP_LOGIN',
  FORGOT_PASSWORD = 'FORGOT_PASSWORD',
  RESET_PASSWORD = 'RESET_PASSWORD',
  UPDATE_INFO = 'UPDATE_INFO',
  DELETE_ACCOUNT = 'DELETE_ACCOUNT',
  OTP_CHANGE_PASSWORD = 'CHANGE_PASSWORD',
  CHANGE_PHONE = 'CHANGE_PHONE',
}

export type MyChar = {
  charName: string;
  level: number;
  gold: number;
  knb: number;
};
