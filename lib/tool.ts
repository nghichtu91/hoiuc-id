
import crypto from "crypto";

export function buildOtpEmailHtml(
  otp: string,
  username?: string,
  verifyUrl?: string
) {
  const safeOtp = otp.toString().padStart(6, "0");

  return `
  <!DOCTYPE html>
  <html lang="vi">
  <head>
    <meta charset="UTF-8" />
    <title>Mã xác thực OTP</title>
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  </head>
  <body style="margin:0;padding:0;background-color:#f4f4f5;font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f5;padding:24px 0;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e4e4e7;">
            
            <!-- Header -->
            <tr>
              <td style="padding:20px 24px;border-bottom:1px solid #e4e4e7;background:#111827;">
                <h1 style="margin:0;font-size:18px;font-weight:600;color:#f9fafb;">
                  Mã xác thực tài khoản
                </h1>
              </td>
            </tr>

            <!-- Greeting -->
            <tr>
              <td style="padding:24px 24px 16px 24px;color:#111827;font-size:14px;line-height:1.6;">
                <p style="margin:0 0 8px 0;">
                  Xin chào${username ? ` <b>${username}</b>` : ""},
                </p>
                <p style="margin:0 0 12px 0;">
                  Đây là mã OTP để xác thực tài khoản của bạn:
                </p>
              </td>
            </tr>

            <!-- OTP Code -->
            <tr>
              <td align="center" style="padding:8px 24px 16px 24px;">
                <div style="
                    display:inline-block;
                    padding:12px 24px;
                    border-radius:999px;
                    background:#111827;
                    letter-spacing:0.32em;
                    font-size:20px;
                    font-weight:700;
                    color:#f9fafb;
                    text-align:center;
                    font-family:monospace;
                  ">
                  ${safeOtp}
                </div>
              </td>
            </tr>

            <!-- Verify Button -->
            ${
              verifyUrl
                ? `
            <tr>
              <td align="center" style="padding:12px 24px 20px 24px;">
                <a href="${verifyUrl}" style="
                    display:inline-block;
                    background:#2563eb;
                    padding:12px 24px;
                    color:white;
                    border-radius:8px;
                    text-decoration:none;
                    font-size:15px;
                    font-weight:600;
                    box-shadow:0 2px 4px rgba(0,0,0,0.1);
                  ">
                  Xác thực tài khoản
                </a>
              </td>
            </tr>
            `
                : ""
            }

            <!-- Footer -->
            <tr>
              <td style="padding:0 24px 16px 24px;color:#4b5563;font-size:12px;line-height:1.6;">
                <p style="margin:0 0 4px 0;">
                  💡 Mã OTP này có hiệu lực trong <b>5 phút</b> và chỉ sử dụng một lần.
                </p>
                <p style="margin:0 0 4px 0;">
                  Nếu bạn không yêu cầu xác thực, vui lòng bỏ qua email.
                </p>
              </td>
            </tr>

            <tr>
              <td style="padding:0 24px 20px 24px;color:#9ca3af;font-size:11px;line-height:1.5;border-top:1px solid #e4e4e7;">
                <p style="margin:12px 0 0 0;">
                  Đây là email tự động, vui lòng không trả lời lại.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
}

const SECRET = process.env.OTP_SECRET || "super-secret-key";

export function generateOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function createOtpToken(otp: string, email: string) {
  const exp = Date.now() + 24 * 60 * 60 * 1000; // 1 ngày

  const payload = JSON.stringify({ otp, email, exp });
  const payloadBase64 = Buffer.from(payload).toString("base64url");

  const signature = crypto
    .createHmac("sha256", SECRET)
    .update(payloadBase64)
    .digest("base64url");

  return `${payloadBase64}.${signature}`;
}

export function decodeOtpToken(token: string) {
  try {
    const [payloadB64, sig] = token.split(".");

    const checkSig = crypto
      .createHmac("sha256", SECRET)
      .update(payloadB64)
      .digest("base64url");

    if (sig !== checkSig) return null; // token bị sửa

    const json = Buffer.from(payloadB64, "base64url").toString();
    return JSON.parse(json);
  } catch {
    return null;
  }
}