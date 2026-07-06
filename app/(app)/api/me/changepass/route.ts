import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import axios, { AxiosError } from 'axios';
import { z } from 'zod';
import { AipServerResponse } from '@/types/apiRep';
import { IUserUpdate } from '@/types/user';
import { requireAuth } from '@/lib/auth-utils';
import { getClientIp } from '@/lib/client-ip';

const schema = z.object({
  password: z
    .string({ required_error: 'Vui lòng nhập mật khẩu' })
    .regex(/^(?=.*[a-zA-Z])(?=.*\d).+$/, {
      message: 'Mật khẩu phải chữ và số.',
    })
    .min(8, 'Nhập ít nhất 8 ký tự')
    .max(32, 'Nhập tối đa 32 ký tự'),
  oldPassword: z.string().optional(),
  otp: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const token = await requireAuth(req);

  if (token instanceof NextResponse) {
    return NextResponse.json(
      { success: false, message: 'Có lỗi không tải được' },
      { status: 401 },
    );
  }

  const body = await req.json();
  const result = schema.safeParse(body);

  if (!result.success) {
    return NextResponse.json(
      { message: result.error.message, errors: result.error.errors },
      { status: 400 },
    );
  }

  const userFields = result.data as IUserUpdate;
  const username = token?.userName;

  try {
    const SECKEY = process.env.API_SECKEY || 'vlY/£U7A00oy)vH7<*3m';
    const timeHas = Date.now();
    const ip = getClientIp(req);
    const OtpTxt = userFields.otp;
    const currentPassword = userFields.oldPassword;
    const newPassword = userFields.password;

    const v = createHash('md5')
      .update(
        `${ip}|${username}|${currentPassword}|${newPassword}|${OtpTxt}|${timeHas}|${SECKEY}`,
      )
      .digest('hex')
      .toString();

    const regParams = {
      userName: username,
      OtpTxt: OtpTxt,
      time: timeHas,
      hash: v,
      ClientIp: ip,
      currentPassword: currentPassword,
      newPassword: newPassword,
    };
    const t = await axios.post<AipServerResponse>(
      `${process.env.API_URL}SAuth/ChangePassword` ||
        'https://chat.ghmgames.vn/api/SAuth/ChangePassword',
      regParams,
    );
    console.log(t.data);
    return NextResponse.json({ ...t.data }, { status: 200 });
  } catch (error) {
    const msg = 'Có lỗi trong quá trình đổi mật khẩu.';
    if (error instanceof AxiosError) {
      const err = error as AxiosError<AipServerResponse>;
      console.log(err.response?.data);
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
