const nodemailer = require('nodemailer');

const getTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) return null;
  return nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE || 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
  });
};

const statusMessages = {
  Pending:   'Your order has been received and is queued for processing.',
  Cutting:   'Great news! Your fabric is now being carefully cut.',
  Stitching: 'Your blouse is being stitched with love and care!',
  Ready:     'Your order is ready for pickup! Come visit us soon. 🎉',
  Delivered: 'Your order has been delivered. We hope you love it! 💕',
};

exports.sendOrderStatusEmail = async ({ customerEmail, customerName, orderId, status }) => {
  const transporter = getTransporter();
  if (!transporter) return;

  const message = statusMessages[status] || `Your order status has been updated to: ${status}`;
  const shortId = String(orderId).slice(-6).toUpperCase();

  try {
    await transporter.sendMail({
      from: `"Stitch Shop" <${process.env.EMAIL_USER}>`,
      to: customerEmail,
      subject: `Order #${shortId} Update: ${status} — Stitch Shop`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);">
          <div style="background:linear-gradient(135deg,#db2777,#9d174d);padding:36px 32px;text-align:center;">
            <h1 style="color:white;margin:0;font-size:28px;letter-spacing:1px;">✂ Stitch Shop</h1>
            <p style="color:rgba(255,255,255,0.8);margin:8px 0 0;font-size:14px;">Custom Blouse Tailoring</p>
          </div>
          <div style="padding:36px 32px;">
            <p style="color:#374151;font-size:16px;margin:0 0 8px;">Hi <strong>${customerName}</strong>,</p>
            <p style="color:#374151;font-size:16px;margin:0 0 24px;">${message}</p>
            <div style="background:#fdf2f8;border-left:4px solid #db2777;padding:20px;border-radius:0 8px 8px 0;margin-bottom:24px;">
              <p style="margin:0;color:#6b7280;font-size:13px;text-transform:uppercase;letter-spacing:0.5px;">Order Reference</p>
              <p style="margin:4px 0;color:#111827;font-weight:700;font-size:18px;font-family:monospace;">#${shortId}</p>
              <p style="margin:8px 0 0;font-size:14px;">
                <span style="background:#db2777;color:white;padding:4px 12px;border-radius:20px;font-weight:600;">${status}</span>
              </p>
            </div>
            <p style="color:#6b7280;font-size:14px;">Track your order anytime by logging into your account.</p>
            <p style="color:#6b7280;font-size:14px;margin-top:24px;padding-top:24px;border-top:1px solid #f3f4f6;">Thank you for choosing <strong style="color:#db2777;">Stitch Shop</strong>! 💕</p>
          </div>
        </div>
      `,
    });
  } catch (err) {
    console.error('Email send failed:', err.message);
  }
};
