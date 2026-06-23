const mongoose = require('mongoose');
const Model = mongoose.model('Nvr');
const AxiosDigestAuth = require('@mhoc/axios-digest-auth').default;
const convert = require('xml-js');
const { getLogDescription } = require('@/utils/helpers');

const processLogData = (item) => {
  const ld = item.logDescriptor || {};
  const metaId = ld.metaId?._text || "";
  const time = ld.StartDateTime?._text;
  const ip = ld.ipAddress?._text;
  
  // 1. Xử lý Log Báo động (Alarm)
  if (metaId.includes('/Alarm/')) {
    const parts = metaId.split('/'); 
    const action = parts[2]; // motionStart hoặc motionStop
    const channel = parts[3] || "";
    
    return {
      time,
      type: "Báo động",
      subType: action === 'motionStart' ? 'Dừng ghi' : 
               action === 'motionStop' ? 'Bắt đầu ghi' : action,
      channel: channel ? `D${channel}` : "",
      userName: "N/A",
      ip: ip === '0.0.0.0' ? '' : ip
    };
  }

  // 2. Xử lý Log Hệ thống (runStatusInfo)
  if (metaId.includes('/Infomation/runStatusInfo')) {
    return {
      time,
      type: "Thông tin",
      subType: "Thông tin trạng thái hệ thống",
      channel: "-",
      userName: "Hệ thống",
      ip: ""
    };
  }

  // 3. Fallback: Xử lý bằng hàm helper cũ nếu là log hệ thống thông thường
  const majorCode = ld.majorType?._text;
  const minorCode = ld.minorType?._text;
  const description = getLogDescription(majorCode, minorCode);

  return {
    time,
    type: description.major || "Khác",
    subType: description.minor || metaId,
    channel: ld.localID?._text || ld.localId?._text || "",
    userName: ld.userName?._text || "",
    ip: ip === '0.0.0.0' ? '' : ip
  };
};

const logSearch = async (req, res) => {
  try {
    const { ip4 } = req.params;
    const { startTime, endTime } = { ...req.body, ...req.query };

    const nvr = await Model.findOne({ ip4: ip4, removed: false });
    if (!nvr) return res.status(404).json({ success: false, message: 'NVR không tồn tại' });

    const digestAuth = new AxiosDigestAuth({
      username: nvr.login_username,
      password: nvr.login_password,
    });

    let allLogs = [];
    let position = 0;
    let totalMatches = 0;
    const limitPerRequest = 2000; // Ngưỡng an toàn tối đa cho thiết bị Hikvision

    // Thực hiện vòng lặp để lấy hết dữ liệu theo pagination của NVR
    do {
      const xmlBody = `<?xml version="1.0" encoding="utf-8"?>
      <CMSearchDescription>
          <searchID>CBB56D3B-D100-0001-95C3-E94215005E70</searchID>
          <metaId>log.std-cgi.com</metaId>
          <timeSpanList>
              <timeSpan>
                  <startTime>${startTime}</startTime>
                  <endTime>${endTime}</endTime>
              </timeSpan>
          </timeSpanList>
          <maxResults>${limitPerRequest}</maxResults>
          <searchResultPostion>${position}</searchResultPostion>
      </CMSearchDescription>`;

      console.log("---------------", position);
      console.log(xmlBody);
      console.log("---------------");
      
      const response = await digestAuth.request({
        method: 'POST',
        url: `http://${ip4}/ISAPI/ContentMgmt/logSearch`,
        data: xmlBody,
        headers: { 'Content-Type': 'application/xml' }
      });

      const jsonObj = convert.xml2js(response.data, { compact: true });
      const result = jsonObj.CMSearchResult;
      
      totalMatches = parseInt(result.numOfMatches?._text || 0);
      
      const matchList = result.matchList?.searchMatchItem;
      const items = Array.isArray(matchList) ? matchList : (matchList ? [matchList] : []);

      // Xử lý và gộp log vào mảng tổng
      const logs = items.map(item => processLogData(item));
      allLogs = allLogs.concat(logs);

      // Cập nhật vị trí cho đợt lấy tiếp theo
      position += items.length;
      console.log(items, position, totalMatches);
      // Dừng nếu đã lấy đủ hoặc không còn dữ liệu
      if (items.length === 0 || position >= totalMatches) break;
      console.log(position, totalMatches);
      
    } while (position < totalMatches);

    return res.status(200).json({ 
      success: true, 
      result: allLogs, 
      total: totalMatches 
    });

  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = logSearch;