const api = require('../api/api');

const system = require('../module/system');
const network = require('../module/network');
const os = require('../module/os');
const cpu = require('../module/cpu');
const memory = require('../module/memory');
const disk = require('../module/filesystem');
const program = require('../module/program');
const processes = require('../module/processes');
const filesystem = require('../module/filesystem');

const Device = {
    uuid    : null,
    ip4     : null,
    os      : null,
    cpu     : null,
    memory  : null,
    disk    : null,   
    program : null 
}

const Process = {
    uuid    : null,
    ip4     : null,
    cpu     : null,
    memory  : null,
    disk    : null,   
    network : null,
    gpu     : null,
}

const History = {
    uuid    : null,
    ip4     : null,
    cpu     : null,
    memory  : null,
    disk    : null,   
    network : null,
    gpu     : null,
    program : null 
}

const DeviceInfo = {
    uuid            : null,
    ip4             : null,
    manufacturer    : null,
    model           : null,
    mac             : null,
    serial          : null,
    sku             : null,
    memory          : null,
    filesystem      : null,
    os              : null
}

exports.device = (callback) => {
    let promise = new Promise(function(resolve, reject) {
        resolve();
        reject();
    });

    promise.then(async function(){
        await system.system().then((data) => {
            Device.uuid = data.uuid;
        });

        await system.uuid().then((data) => {
            Device.mac = data.macs[0];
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

        await memory.memLayout().then((data) => {
            Device.memory = data;
        });

        await disk.diskLayout().then((data) => {
            Device.disk = data;
        });

        await program.getInstalledApps().then((data) => {
            Device.program = data;
        });
        callback(Device);
    });
    return Device;
}

exports.deviceProcess = () => {
    let url = 'api-public/device-process/create';

    let promise = new Promise(function(resolve, reject) {
        resolve();
        reject();
    });

    promise.then(async function(){
        await system.system().then((data) => {
            Process.uuid = data.uuid;
        });
        
        await network.networkInterfaces('default').then((data) => {
            Process.ip4 = data.ip4;
        });

        await processes.currentLoad().then((data) => {
            Process.cpu = Number(data.currentLoad).toFixed(1);
        });

        await memory.mem().then((data) => {
            Process.memory = Number(((data.used/data.total)*100).toFixed(1));
        });

        api.post(url, Process).then(function (response) {
            console.log('Update Device Process Success');
        })
        .catch(function (error) {
            console.log('Update Device Process Error');
        });
    });
}

exports.deviceHistory = () => {
    let url = 'api-public/device-history/create';

    let promise = new Promise(function(resolve, reject) {
        resolve();
        reject();
    });

    promise.then(async function(){
        await system.system().then((data) => {
            History.uuid = data.uuid;
        });
        
        await network.networkInterfaces('default').then((data) => {
            History.ip4 = data.ip4;
        });

        await cpu.cpu().then((data) => {
            History.cpu = data;
        });

        await memory.memLayout().then((data) => {
            History.memory = data;
        });

        await disk.diskLayout().then((data) => {
            History.disk = data;
        });
        
        api.post(url, History).then(function (response) {
            console.log('Update Device History Success');
        })
        .catch(function (error) {
            console.log('Update Device History Error');
        });
    });
}

exports.deviceInfo = () => {

    let url = 'api-public/device/system';

    let promise = new Promise(function(resolve, reject) {
        resolve();
        reject();
    });

    promise.then(async function(){
        await network.networkInterfaces('default').then((data) => {
            DeviceInfo.ip4 = data.ip4;
        });

        await system.uuid().then((data) => {
            DeviceInfo.mac = data.macs[0];
        });

        await memory.memLayout().then((data) => {
            DeviceInfo.memory = data;
        });

        await filesystem.diskLayout().then((data) => {
            DeviceInfo.filesystem = data;
        });

        await os.osInfo().then((data) => {
            DeviceInfo.os = data;
        });

        await system.system().then((data) => {
            DeviceInfo.uuid         = data.uuid;
            DeviceInfo.manufacturer = data.manufacturer;
            DeviceInfo.model        = data.model;
            DeviceInfo.serial       = data.serial;
            DeviceInfo.sku          = data.sku;
    
            api.post(url, DeviceInfo).then(function (response) {
                console.log("Update Device Info Success !");
            })
            .catch(function (error) {
                console.log("Update Device Info Fall !", error);
            });
    
        });
    });
    
}