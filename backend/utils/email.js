const mongoose = require('mongoose');
const Setting = mongoose.model('Setting');
const nodemailer = require('nodemailer');

const getEmailConfig = async () => {
  const settings = await Setting.find({ 
    settingCategory: 'email_settings',
    enabled: true,
    removed: false 
  }).lean();

  const config = {};
  settings.forEach(s => {
    config[s.settingKey] = s.settingValue;
  });
  
  // Kiểm tra xem đã có đủ cấu hình cần thiết chưa
  if (!config.smtp_host || !config.smtp_user || !config.smtp_pass || !config.recipient_emails) {
    return null;
  }
  return config;
};

const sendNvrStatusEmail = async (channel) => {
  const config = await getEmailConfig();

  // Kiểm tra: Nếu không có cấu hình thì dừng lại
  if (!config) {
    console.log('Chưa cấu hình email hoặc cấu hình thiếu thông tin, bỏ qua gửi mail.');
    return;
  }

  const transporter = nodemailer.createTransport({
    host: config.smtp_host,
    port: parseInt(config.smtp_port) || 587,
    secure: false,
    auth: {
      user: config.smtp_user,
      pass: config.smtp_pass,
    },
  });

  // Điều chỉnh trạng thái cho phù hợp
  const isOnline = channel.status;
  const statusLabel = isOnline ? 'ĐÃ KẾT NỐI LẠI (ONLINE)' : 'BỊ NGẮT KẾT NỐI (OFFLINE)';
  const statusIcon = isOnline ? '✅' : '❌';
  const mailSubject = `[CẢNH BÁO NVR] ${channel.channelName} - ${statusLabel} ${statusIcon}`;

  const mailOptions = {
    from: `"NVR System" <${config.smtp_user}>`,
    to: config.recipient_emails,
    subject: mailSubject,
    text: `
      Thông báo thay đổi trạng thái kênh giám sát:
      
      --------------------------------------------------
      TRẠNG THÁI: ${statusLabel} ${statusIcon}
      --------------------------------------------------
      
      Thông tin chi tiết:
      - Tên kênh:   ${channel.channelName}
      - ID kênh:    ${channel.channelId}
      - IP Kênh:    ${channel.channelIp || 'N/A'}
      - IP Đầu ghi: ${channel.nvrIp}
      - Thời gian:  ${new Date().toLocaleString('vi-VN')}
      
      Vui lòng kiểm tra lại hệ thống nếu cần thiết.
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    console.log(`Đã gửi email thông báo cho kênh: ${channel.channelName}`);
  } catch (error) {
    console.error('Lỗi khi gửi email:', error);
  }
};

module.exports = {
  sendNvrStatusEmail,
};