import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
//mport { RecaptchaVerifyResponse } from '@/types/user';
//import { generateOtp } from '@/lib/tool';
import axios, { AxiosError } from 'axios';
// import { QueryFailedError } from 'typeorm';
//import { UserService } from '@/services/UserService';
import { AipServerResponse } from '@/types/apiRep';
import { getClientIp } from '@/lib/client-ip';
import { formatPhoneNumber } from '@/lib/helper';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { username, password, phone, otp } = body;

  if (!username || !password) {
    return NextResponse.json({ error: 'Thiếu thông tin' }, { status: 400 });
  }

  try {
    const SECKEY = process.env.API_SECKEY || 'vlY/£U7A00oy)vH7<*3m';
    const timeHas = Date.now();
    const ip = getClientIp(req);
    const phoneNumber = formatPhoneNumber(phone);
    const OtpTxt = otp;
    const v = createHash('md5')
      .update(
        `${ip}|${username}|${phoneNumber}|${OtpTxt}|${password}|${timeHas}|${SECKEY}`,
      )
      .digest('hex')
      .toString();

    const regParams = {
      userName: username,
      phoneNumber: phoneNumber,
      newPassword: password,
      OtpTxt: OtpTxt,
      time: timeHas,
      hash: v,
      ClientIp: ip,
    };

    console.log(regParams)
    const t = await axios.post<AipServerResponse>(
      `${process.env.API_URL}SAuth/ForgotPassword` ||
        'https://chat.ghmgames.vn/api/SAuth/ForgotPassword',
      regParams,
    );

    return NextResponse.json({ message: t.data.message }, { status: 200 });
  } catch (error) {
    const msg = 'Có lỗi trong quá trình đăng ký.';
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
