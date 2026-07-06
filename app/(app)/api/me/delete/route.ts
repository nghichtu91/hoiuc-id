import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
//mport { RecaptchaVerifyResponse } from '@/types/user';
//import { generateOtp } from '@/lib/tool';
import axios, { AxiosError } from 'axios';
// import { QueryFailedError } from 'typeorm';
//import { UserService } from '@/services/UserService';
import { AipServerResponse, AipServerUpdateInfoResponse } from '@/types/apiRep';
import { requireAuth } from '@/lib/auth-utils';
import { getClientIp } from '@/lib/client-ip';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { password, opt } = body;
  const token = await requireAuth(req);

  if (token instanceof NextResponse) {
    return NextResponse.json(
      { success: false, message: 'Có lỗi không tải được' },
      { status: 401 },
    ); // trả về 401 hoặc 403 nếu lỗi
  }

  const username = token?.userName;

  try {
    const SECKEY = process.env.API_SECKEY || 'vlY/£U7A00oy)vH7<*3m';
    const timeHas = Date.now();
    const ip = getClientIp(req);
    const OtpTxt = opt;
    const v = createHash('md5')
      .update(`${ip}|${username}|${password}|${OtpTxt}|${timeHas}|${SECKEY}`)
      .digest('hex')
      .toString();

    const regParams = {
      userName: username,
      password: password,
      OtpTxt: OtpTxt,
      time: timeHas,
      hash: v,
      ClientIp: ip,
    };
    const t = await axios.post<AipServerUpdateInfoResponse>(
      `${process.env.API_URL}SAuth/DeleteAccount` ||
        'https://chat.ghmgames.vn/api/SAuth/DeleteAccount',
      regParams,
    );
    return NextResponse.json({ ...t.data }, { status: 200 });
  } catch (error) {
    const msg = 'Có lỗi trong quá trình xóa tài khoản.';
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
