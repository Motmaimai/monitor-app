const nodeDiskInfo = require('node-disk-info'); 

exports.getDiskInfo = function() {
    // async way
    return nodeDiskInfo.getDiskInfo();
}