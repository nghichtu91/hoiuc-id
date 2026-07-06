import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
//mport { RecaptchaVerifyResponse } from '@/types/user';
//import { generateOtp } from '@/lib/tool';
import axios, { AxiosError } from 'axios';
import { getToken } from 'next-auth/jwt';
// import { QueryFailedError } from 'typeorm';
//import { UserService } from '@/services/UserService';
import { AipServerResponse, eActions } from '@/types/apiRep';
import { getClientIp } from '@/lib/client-ip';
import { formatPhoneNumber } from '@/lib/helper';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { type, phone, username } = body;
  const token = await getToken({ req });

  let phoneNumber = phone ? formatPhoneNumber(phone) : '';
  let userName = username;

  if (token) {
    userName = token.userName;
    console.log(token.verifyStatus);
    if (token.verifyStatus === 1) {
      phoneNumber = type === eActions.CHANGE_PHONE ? phoneNumber : '';
    }
  }

  try {
    const SECKEY = process.env.API_SECKEY || 'vlY/£U7A00oy)vH7<*3m';
    const timeHas = Date.now();
    const ip = getClientIp(req);
    const v = createHash('md5')
      .update(`${ip}|${userName}|${phoneNumber}|${timeHas}|${SECKEY}`)
      .digest('hex')
      .toString();

    const regParams = {
      userName: userName,
      phoneNumber: phoneNumber,
      time: timeHas,
      hash: v,
      ClientIp: ip,
      type: type,
    };

    console.log(regParams);
    const t = await axios.post<AipServerResponse>(
      `${process.env.API_URL}SAuth/GetOtp` ||
        'https://chat.ghmgames.vn/api/SAuth/GetOtp',
      regParams,
      {
        headers: {
          'Content-Type': 'application/json',
        },
        withCredentials: true,
      },
    );

    return NextResponse.json({ message: t.data.message }, { status: 200 });
  } catch (error) {
    const msg = 'Có lỗi trong quá trình lấy mã otp.';
    if (error instanceof AxiosError) {
      const err = error as AxiosError<AipServerResponse>;
      return NextResponse.json(
        {
          message: err.response?.data.code,
          error: err.response?.data.message || msg,
        },
        { status: 400 },
      );
    }

    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
