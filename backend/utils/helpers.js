const formatSizeUnits = (bytes) => {
  if (bytes >= 1099511627776) {
    bytes = (bytes / 1099511627776).toFixed(2) + ' TB';
  } else if (bytes >= 1073741824) {
    bytes = (bytes / 1073741824).toFixed(2) + ' GB';
  } else if (bytes >= 1048576) {
    bytes = (bytes / 1048576).toFixed(2) + ' MB';
  } else if (bytes >= 1024) {
    bytes = (bytes / 1024).toFixed(2) + ' KB';
  } else if (bytes > 1) {
    bytes = bytes + ' bytes';
  } else if (bytes == 1) {
    bytes = bytes + ' byte';
  } else {
    bytes = '0 bytes';
  }
  return bytes;
};
const formatPercent = (data) => {
  if (!isNaN(data) && data.toString().indexOf('.') != -1) {
    return `${data.toFixed(2)} %`;
  }
  return null;
};

const stringConnect = (data, connect = '°C') => {
  return `${data} ${connect}`;
};

const timeToMinutes = (data) => {
  const minutes = data / (100 * 60);
  return `${minutes} minutes`;
};

const switchReason = (data) => {
  switch (data) {
    case 1:
      return 'No events';
    case 2:
      return 'High line voltage';
    case 3:
      return 'Brownout';
    case 4:
      return 'Loss of mains power';
    case 5:
      return 'Small temporary power drop';
    case 6:
      return 'Large temporary power drop';
    case 7:
      return 'Small spike';
    case 8:
      return 'Large spike';
    case 9:
      return 'UPS self test';
    case 10:
      return 'Excessive input voltage fluctuation';
  }
};

const switchYesFail = (data) => {
  return data ? 'Yes' : 'Fail';
};

const switchTrueFalse = (data) => {
  if (data == 1) {
    return true;
  }
  if (data == 'true') {
    return true;
  }
  return false;
};

const getLogDescription = (majorType, minorType) => {
  // Map Major Type (Loại lớn)
  const majorMap = {
    "0": "Thông tin", // Thường là 0
    "1": "Cảnh báo",
    "2": "Báo động"
  };

  // Map Minor Type (Loại phụ) - Cần bổ sung dựa trên kết quả log thực tế
  const minorMap = {
    "1": "Bắt đầu ghi",
    "2": "Dừng ghi",
    "3": "Thông tin trạng thái hệ thống",
    // Thêm các mã khác khi bạn thấy trong console.log
  };

  return {
    major: majorMap[majorType] || "Khác",
    minor: minorMap[minorType] || "Khác"
  };
};

module.exports = {
  formatSizeUnits,
  formatPercent,
  stringConnect,
  timeToMinutes,
  switchReason,
  switchYesFail,
  switchTrueFalse,
  getLogDescription
};
