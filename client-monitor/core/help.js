const system = require('../module/system');
const network = require('../module/network');
const os = require('../module/os');
const cpu = require('../module/cpu');
const memory = require('../module/memory');
const disk = require('../module/filesystem');

const Device = {
    uuid    : null,
    ip4     : null,
    os      : null,
    cpu     : null,
    memory  : null,
    disk    : null,    
}

exports.device = () => {
    let promise = new Promise(function(resolve, reject) {
        resolve();
        reject();
    });

    promise.then(async function(){
        await system.system().then((data) => {
            Device.uuid = data.uuid;
        });
        
        await network.networkInterfaces('default').then((data) => {
            Device.ip4 = data.ip4;
        });

        await os.osInfo().then((data) => {
            Device.os = data;
        });

        await cpu.cpu().then((data) => {
            Device.cpu = data;
        });

        await memory.mem().then((data) => {
            Device.memory = data;
        });

        await disk.diskLayout().then((data) => {
            Device.disk = data;
        });

    });
    console.log(Device);
    return Device;
}


exports.system = () => {
    
}