import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import axios, { AxiosError } from 'axios';
import { AipServerResponse, ApiRegResquest } from '@/types/apiRep';
import { decrypt, deleteSession } from '@/lib/websession';
import { createHash } from 'node:crypto';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { username, otp } = body;

  if (!username || !otp) {
    return NextResponse.json({ error: 'Thiếu thông tin' }, { status: 400 });
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(`session_token_${username}`)?.value;
  const sessionWeb = await decrypt(token);
  
  // Ensure we pass an object to axios. If sessionWeb.data is a JSON string parse it,
  // otherwise default to an empty object.
  const regParams =
    sessionWeb && typeof sessionWeb.data === 'string'
      ? JSON.parse(sessionWeb.data)
      : {};

  try {
    const SECKEY = process.env.API_SECKEY || 'vlY/£U7A00oy)vH7<*3m';
    const g = regParams as ApiRegResquest;
    const timeHas = Date.now();
    const hash = createHash('md5')
          .update(
            `${g.ClientIp}|${username}|${g.phoneNumber}|${otp}|${g.password}|${timeHas}|${SECKEY}`,
          )
          .digest('hex')
          .toString();
    
    g.OtpTxt = otp;
    g.hash = hash;
    g.time = timeHas;
    await axios.post<AipServerResponse>(
      `${process.env.API_URL}SAuth/Register` ||
        'https://chat.ghmgames.vn/api/SAuth/Register',
      g,
    );
    deleteSession();
    return NextResponse.json(
      { message: 'Xác thực tài khoản thành công.' },
      { status: 200 },
    );
  } catch (error) {
    const msg = 'Có lỗi trong quá trình xác thực.';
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
    return NextResponse.json({ message: msg, error: msg }, { status: 500 });
  }
}
