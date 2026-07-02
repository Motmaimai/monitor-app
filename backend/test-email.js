// test-email.js
const nodemailer = require('nodemailer');

// Cấu hình kết nối - Bro điền thông tin chính xác từ IT công ty cung cấp
const transporter = nodemailer.createTransport({
  host: 'mail.mcnex.com', // Thay bằng SMTP Host của công ty
  port: 587,                       // Thường là 587 cho TLS
  secure: false,                   // false nếu dùng STARTTLS (cổng 587)
  auth: {
    user: 'nhat.it.vn@mcnex.com',
    pass: '123456@Abcdefg'
  },
  // Nếu server công ty dùng chứng chỉ tự ký (self-signed), hãy mở comment dòng dưới
  // tls: { rejectUnauthorized: false } 
});

async function sendTestEmail() {
  try {
    console.log('Đang kết nối đến server mail...');
    
    const info = await transporter.sendMail({
      from: '"Test NVR Monitor" <nhat.it.vn@mcnex.com>',
      to: 'nhat.it.vn@mcnex.com',
      subject: 'Test Kết Nối SMTP Server',
      text: 'Nếu nhận được mail này, hệ thống NVR của bro đã gửi mail thành công!',
    });

    console.log('Email đã gửi thành công! Message ID:', info.messageId);
  } catch (error) {
    console.error('Lỗi khi gửi mail:', error.message);
    if (error.response) {
      console.error('Chi tiết lỗi từ server:', error.response);
    }
  }
}

sendTestEmail();