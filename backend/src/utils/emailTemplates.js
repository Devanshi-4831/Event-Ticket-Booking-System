export function otpEmailTemplate({ name, otp }) {
  return `
    <div style="font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #e2e8f0;border-radius:14px;">
      <h2 style="color:#4c1d95;margin:0 0 8px;">ShowSpot Password Reset</h2>
      <p style="color:#475569;font-size:14px;">Hi ${name}, use the 6-digit OTP below to reset your password. It expires in 10 minutes.</p>
      <div style="margin:18px 0;padding:14px;background:#f5f3ff;border-radius:10px;text-align:center;font-size:28px;font-weight:800;letter-spacing:6px;color:#5b21b6;">
        ${otp}
      </div>
      <p style="color:#94a3b8;font-size:12px;margin:0;">If you did not request this, you can safely ignore this email.</p>
    </div>
  `;
}
