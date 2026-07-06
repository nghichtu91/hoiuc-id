import { createHash } from 'node:crypto';
import axios, { AxiosError } from 'axios';
import { NextAuthOptions } from 'next-auth';
import { encode } from 'next-auth/jwt';
import CredentialsProvider from 'next-auth/providers/credentials';
import { AipServerResponse, LoginResponse } from '@/types/apiRep';

// async function refreshAccessToken(token: JWT): Promise<JWT> {
//   try {
//     const refreshTokenResponse = await axios.post<RefreshTokenResponse>(
//       `${process.env.API_URL}SAuth/RefreshToken` ||
//         'https://chat.ghmgames.vn/api/SAuth/RefreshToken',
//       {
//         refreshToken: token?.refreshToken,
//       },
//     );
//     const refreshedData = refreshTokenResponse.data;

//     if (!refreshTokenResponse.data.isSuccess) {
//       return {
//         ...token,
//         error: 'RefreshAccessTokenError', // Đánh dấu lỗi để Client biết và bắt Logout
//       };
//     }

//     console.log("4444444444", {
//       ...token,
//       accessToken: refreshedData.accessToken,
//       refreshToken: refreshedData.refreshToken,
//       accessTokenExpires: Date.parse(refreshedData.accessTokenExpiresAtUtc),
//       refreshTokenExpires: Date.parse(refreshedData.refreshTokenExpiresAtUtc),
//     });
//     return {
//       ...token,
//       accessToken: refreshedData.accessToken,
//       refreshToken: refreshedData.refreshToken,
//       accessTokenExpires: Date.parse(refreshedData.accessTokenExpiresAtUtc),
//       refreshTokenExpires: Date.parse(refreshedData.refreshTokenExpiresAtUtc),
//     };
//   } catch (error) {
//     console.error('RefreshAccessTokenError', error);
//     return {
//       ...token,
//       error: 'RefreshAccessTokenError', // Đánh dấu lỗi để Client biết và bắt Logout
//     };
//   }
// }

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        username: {},
        password: {},
        opt: {},
      },
      async authorize(credentials, req) {
        const SECKEY = process.env.API_SECKEY || 'vlY/£U7A00oy)vH7<*3m';
        const timeHas = Date.now();
        let ip = '127.0.0.1';

        if (req && req.headers) {
          // 1. Check Cloudflare header
          const cfIp = req.headers['cf-connecting-ip'];

          // 2. Check X-Forwarded-For (Nginx, Vercel proxy)
          const forwardedFor = req.headers['x-forwarded-for'];

          // 3. Check X-Real-IP
          const realIp = req.headers['x-real-ip'];

          if (typeof cfIp === 'string') {
            ip = cfIp;
          } else if (typeof forwardedFor === 'string') {
            ip = forwardedFor.split(',')[0].trim();
          } else if (typeof realIp === 'string') {
            ip = realIp;
          }
        }

        ip = ip === '::1' ? '127.0.0.1' : ip;
        //const OtpTxt = '';

        const v = createHash('md5')
          .update(
            `${ip}|${credentials?.username.trim()}|${credentials?.password.trim()}|${timeHas}|${SECKEY}`,
          )
          .digest('hex')
          .toString();

        const regParams = {
          userName: credentials?.username.trim(),
          password: credentials?.password.trim(),
          OtpTxt: '',
          time: timeHas,
          hash: v,
          ClientIp: ip,
        };

        try {
          const t = await axios.post<LoginResponse>(
            `${process.env.API_URL}SAuth/Login` ||
              'https://chat.ghmgames.vn/api/SAuth/Login',
            regParams,
          );
          const login = t.data;
          if (login.isSuccess) {
            return {
              ...login,
              role: 'user',
              id: String(login.accountId ?? ''),
            };
          }
          return null;
        } catch (error) {
          if (error instanceof AxiosError) {
            const err = error as AxiosError<AipServerResponse>;
            throw new Error(err.response?.data.message);
          }
          throw new Error('Tài khoản hoặc mật khẩu không đúng.');
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        return {
          ...token,
          accessTokenExpires: Date.parse(user.accessTokenExpiresAtUtc),
          refreshTokenExpires: Date.parse(user.refreshTokenExpiresAtUtc),
          ...user,
          accessToken: user.accessToken,
          refreshToken: user.refreshToken,
          role: user.role,
        };
      }

      if (trigger === 'update' && session?.user) {
        return {
          ...token,
          name: session.user.name,
          verifyStatus: session.user.verifyStatus,
          realName: session?.user.realName,
          phoneNumber: session?.user.phoneNumber,
          birthDay: session?.user.birthDay,
          secretQuestion: session?.user.secretQuestion,
          email: session?.user.email,
          charList: session?.user.charList,
          vipLevel: session?.user.vipLevel,
          totalGold: session?.user.totalGold,
          totalMoney: session?.user.totalMoney,
          lastLoginDate: session?.user.lastLoginDate,
        };
      }

      // if (Date.now() >= token.refreshTokenExpires) {
      //   return { ...token, error: 'RefreshTokenExpired' };
      // }

      // // 3. Access Token vẫn còn hạn (trừ hao 30s) -> chạy tiếp bình thường
      // if (Date.now() < token.accessTokenExpires - 30000) {
      //   return token;
      // }

      // 4. Access Token hết hạn nhưng Refresh Token còn hạn -> Gọi hàm làm mới ngầm
      ////const ggg = await refreshAccessToken(token);
      //console.log(ggg)
      return token;
    },
    async session({ session, token }) {
      // Ép các thông tin an toàn từ Token mã hóa ra phía Client
      session.accessToken = token.accessToken;
      session.error = token.error;
      session.user = {
        userName: token.userName,
        accountId: token.accountId,
        role: token.role,
        verifyStatus: token.verifyStatus,
        email: token.email,
        realName: token.realName,
        charList: token.charList,
        vipLevel: token.vipLevel,
        totalGold: token.totalGold,
        totalMoney: token.totalMoney,
        lastLoginDate: token.lastLoginDate,
        accessToken: token.accessToken,
        refreshToken: token.refreshToken,
        phoneNumber: token.phoneNumber,
        birthDay: token.birthDay,
      };
      session.expires = new Date(token.refreshTokenExpires).toISOString();
      return session;
    },
  },
  session: {
    strategy: 'jwt',
  },
  jwt: {
    // Ép Next-Auth cập nhật thời gian sống thực tế (maxAge của Cookie trình duyệt) chạy theo Refresh Token của API
    encode: async ({ secret, token }) => {
      const maxAge = token
        ? Math.floor((token.refreshTokenExpires - Date.now()) / 1000)
        : 0;
      return encode({ secret, token, maxAge });
    },
  },
  pages: {
    signIn: '/auth/signIn',
  },
};
