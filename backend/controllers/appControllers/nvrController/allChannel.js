const mongoose = require('mongoose');
const Model = mongoose.model('Nvr');
const axios = require('axios');
const AxiosDigestAuth = require('@mhoc/axios-digest-auth').default;
const convert = require('xml-js');
const { switchTrueFalse } = require('@/utils/helpers');

const allChannel = async (req, res) => {
 try {
    // 1. Lấy tất cả các NVR từ database
    const nvrs = await Model.find({ removed: false });

    if (!nvrs || nvrs.length === 0) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy NVR nào.' });
    }

    // 2. Định nghĩa hàm xử lý cho từng NVR (tương tự logic cũ của bạn)
    const fetchChannelsForNvr = async (nvr) => {
      try {
        const digestAuth = new AxiosDigestAuth({
          username: nvr.login_username,
          password: nvr.login_password,
        });

        // Gọi đồng thời cả 2 API cho 1 NVR
        const [resInfo, resStatus] = await Promise.all([
          digestAuth.request({ method: 'GET', url: `http://${nvr.ip4}/ISAPI/ContentMgmt/InputProxy/channels` }),
          digestAuth.request({ method: 'GET', url: `http://${nvr.ip4}/ISAPI/ContentMgmt/InputProxy/channels/status` })
        ]);

        const infoList = convert.xml2js(resInfo.data, { compact: true }).InputProxyChannelList.InputProxyChannel;
        const statusList = convert.xml2js(resStatus.data, { compact: true }).InputProxyChannelStatusList.InputProxyChannelStatus;
        // Map data như logic cũ của bạn
        return infoList.map(info => {
          const statusItem = statusList.find(s => s.id?._text === info.id?._text);
          
          return {
            nvrIp: nvr.ip4,
            nvrName: nvr.title,
            info: { 
              id: info.id?._text, 
              name: info.name?._text,
              ip4: info.sourceInputPortDescriptor?.ipAddress?._text || null,
            },
            // Gộp vào 1 object statusInfo
            status: switchTrueFalse(statusItem?.online?._text)
          };
        });
      } catch (err) {
        console.error(`Lỗi khi lấy data từ NVR ${nvr.ip4}:`, err.message);
        return []; // Trả về mảng rỗng nếu 1 server bị lỗi để không làm hỏng toàn bộ request
      }
    };

    // 3. Chạy song song cho tất cả NVR
    const results = await Promise.all(nvrs.map(nvr => fetchChannelsForNvr(nvr)));

    // 4. Gộp mảng kết quả
    const allChannels = results.flat();

    return res.status(200).json({
      success: true,
      result: allChannels,
      count: allChannels.length
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = allChannel;
