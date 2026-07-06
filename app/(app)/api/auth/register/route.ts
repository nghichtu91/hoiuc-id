import { createHash } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
//mport { RecaptchaVerifyResponse } from '@/types/user';
//import { generateOtp } from '@/lib/tool';
import axios, { AxiosError } from 'axios';
// import { QueryFailedError } from 'typeorm';
//import { UserService } from '@/services/UserService';
import { AipServerResponse, ECode } from '@/types/apiRep';
import { RecaptchaVerifyResponse } from '@/types/user';
import { getClientIp } from '@/lib/client-ip';
import { formatPhoneNumber } from '@/lib/helper';
import { createSession } from '@/lib/websession';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { username, password, phone, fullName, dateOfBirth, captchaToken } =
    body;
  //cccd,
  //  email
  const secretKey = process.env.RECAPTCHA_V3_SECRET_KEY;

  if (secretKey && process.env.NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY) {
    if (!captchaToken) {
      return NextResponse.json(
        { success: false, error: 'Thiếu token xác thực.' },
        { status: 400 },
      );
    }

    const secret = process.env.RECAPTCHA_V3_SECRET_KEY!;
    const verifyRes = await fetch(
      'https://www.google.com/recaptcha/api/siteverify',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: `secret=${secret}&response=${captchaToken}`,
      },
    );

    const data: RecaptchaVerifyResponse = await verifyRes.json();
    if (!data.success) {
      return NextResponse.json(
        { success: false, message: 'Token không hợp lệ.' },
        { status: 400 },
      );
    }

    if (data.score !== undefined && data.action === 'register') {
      if (data.score < 0.5) {
        return NextResponse.json(
          {
            success: false,
            reason: 'low_score',
            message:
              'Hệ thống nghi ngờ hành vi tự động. Vui lòng tải lại trang web.',
          },
          { status: 403 },
        );
      }
    }
  }

  if (!username || !password) {
    return NextResponse.json({ error: 'Thiếu thông tin' }, { status: 400 });
  }

  try {
    //const usernameExists = await UserService.usernameExists(username);
    //if (usernameExists) {
    // return NextResponse.json(
    //    { error: 'Tài khoản đã được sử dụng.' },
    //    { status: 409 },
    // );
    //}

    //const phoneExists = await UserService.phoneExists(phone);

    // if (phoneExists) {
    //  return NextResponse.json(
    //    { error: 'Số điện thoại đã được sử dụng.' },
    //     { status: 409 },
    // );
    //}

    //const emailExists = await UserService.emailExists(email);

    // if (emailExists) {
    //  return NextResponse.json(
    //    { error: 'Email đã được sử dụng.' },
    //   { status: 409 },
    //  );
    // }

    const birthDay = dateOfBirth;
    // const otp = generateOtp();

    // await UserService.signUp({
    //   username,
    //   email,
    //   phone,
    //   password,
    //   fullName,
    //   cccd,
    //   birthDay,
    //   otp,
    // });

    /*const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER, // ví dụ: yourname@gmail.com
        pass: process.env.GMAIL_APP_PASSWORD, // App password 16 ký tự
      },
    });*/

    //const opt_check = createOtpToken(otp, username);
    /*transporter.sendMail({
      from: `"NTAPP" <${process.env.GMAIL_USER}>`,
      to: email,
      subject: 'Mã OTP của bạn',
      html: buildOtpEmailHtml(
        otp,
        username,
        `${process.env.VERIFY_URL}?username=${username}&otp=${opt_check}`,
      ),
    });*/

    const SECKEY = process.env.API_SECKEY || 'vlY/£U7A00oy)vH7<*3m';
    const timeHas = Date.now();
    const ip = getClientIp(req);
    const phoneNumber = formatPhoneNumber(phone);
    const OtpTxt = '';
    const v = createHash('md5')
      .update(
        `${ip}|${username}|${phoneNumber}|${OtpTxt}|${password}|${timeHas}|${SECKEY}`,
      )
      .digest('hex')
      .toString();

    const regParams = {
      userName: username,
      phoneNumber: phoneNumber,
      password,
      fullName,
      birthday: birthDay,
      OtpTxt: '',
      time: timeHas,
      hash: v,
      deviceId: '',
      ClientIp: ip,
    };
    createSession(username, JSON.stringify(regParams));
    const t = await axios.post<AipServerResponse>(
      `${process.env.API_URL}SAuth/Register` ||
        'https://chat.ghmgames.vn/api/SAuth/Register',
      regParams,
    );

    if (t.data.code === ECode.OTP_REQUIRED) {
      return NextResponse.json(
        { message: 'Đăng ký thành công.' },
        { status: 201 },
      );
    }
    return NextResponse.json(
      { message: 'Đăng ký thành công.' },
      { status: 200 },
    );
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
