// lib/session.ts
import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'

const secretKey = process.env.SESSION_SECRET
const encodedKey = new TextEncoder().encode(secretKey)

type SessionPayload = {
  userId: string
  expiresAt: Date,
  data: string,
}

// 1. Hàm mã hóa Session
export async function encrypt(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d') // Hết hạn sau 7 ngày
    .sign(encodedKey)
}

// 2. Hàm giải mã Session
export async function decrypt(session: string | undefined) {
  if (!session) return null
  try {
    const { payload } = await jwtVerify(session, encodedKey, {
      algorithms: ['HS256'],
    })
    return payload
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (error) {
    console.log('Giải mã session thất bại')
    return null
  }
}

// 3. Hàm tạo mới Session (Ghi vào Cookie)
export async function createSession(userId: string, data: string) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  const session = await encrypt({ userId,  expiresAt, data: data})

  // Next.js 16 bắt buộc phải có `await` trước cookies()
  const cookieStore = await cookies() 
  
  cookieStore.set(`session_token_${userId}`, session, {
    httpOnly: true, // Bảo mật XSS, client JS không đọc được
    secure: process.env.NODE_ENV === 'production',
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  })
}

// 4. Hàm xóa Session (Đăng xuất)
export async function deleteSession() {
  const cookieStore = await cookies()
  cookieStore.delete('session_token')
}