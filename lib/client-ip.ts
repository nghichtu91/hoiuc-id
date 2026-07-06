import { NextRequest } from 'next/server'

export function getClientIp(req: NextRequest | Request) {
  // 1. Kiểm tra req.ip (đề phòng chạy trên Vercel sau này)
  if ('ip' in req && req.ip) return req.ip

  const headers = req.headers

  // 2. Kiểm tra header chuẩn của Cloudflare
  const cfIp = headers.get('cf-connecting-ip')
  if (cfIp) return cfIp

  // 3. Kiểm tra x-forwarded-for (Phổ biến nhất ở Nginx/Docker)
  const forwardedFor = headers.get('x-forwarded-for')

  
  if (forwardedFor) {
    // x-forwarded-for có dạng "client, proxy1, proxy2". Ta bóc phần tử đầu tiên.
    const firstIp = forwardedFor.split(',')[0].trim()
    if (firstIp) return firstIp === "::1" ? "127.0.0.1": firstIp
  }

  // 4. Kiểm tra các header dự phòng khác
  const realIp = headers.get('x-real-ip')
  
  if (realIp) return realIp === "::1" ? "127.0.0.1": realIp

  return '127.0.0.1' // Fallback nếu chạy ở localhost không có proxy
}