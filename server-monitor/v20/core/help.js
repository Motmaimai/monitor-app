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
const diskInfo = require('../module/disk-info');

const Process = {
    uuid    : null,
    ip4     : null,
    cpu     : {
        currentLoad :    null,
        cores       :    null,
        sockets     :    null
    },
    memory  : null,
    disk    : null,   
    network : null,
    gpu     : null,
}

const ServerInfo = {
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

exports.process = () => {
    let url = 'api-public/server-process/create';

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
            Process.cpu.currentLoad = data.currentLoad
        });

        await cpu.cpu().then((data) => {
            Process.cpu.cores = data.physicalCores;
            Process.cpu.sockets = data.processors;
        });

        await memory.mem().then((data) => {
            Process.memory = {
                usage : data.used,
                total : data.total
            }
        });

        await diskInfo.getDiskInfo().then((data) => {
            Process.disk = data;
        })
        api.post(url, Process).then(function (response) {
            console.log("Start monitor server success !");
        })
        .catch(function (error) {
            console.log("Start monitor server fail !");
        });
    });
}

exports.serverInfo = () => {

    let url = 'api-public/server/system';

    let promise = new Promise(function(resolve, reject) {
        resolve();
        reject();
    });

    promise.then(async function(){
        await network.networkInterfaces('default').then((data) => {
            ServerInfo.ip4 = data.ip4;
        });

        // await system.uuid().then((data) => {
        //     ServerInfo.mac = data.macs[0];
        // });

        await memory.memLayout().then((data) => {
            ServerInfo.memory = data;
        });

        await filesystem.diskLayout().then((data) => {
            ServerInfo.filesystem = data;
        });

        await os.osInfo().then((data) => {
            ServerInfo.os = data;
        });

        await system.system().then((data) => {
            ServerInfo.uuid         = data.uuid;
            ServerInfo.manufacturer = data.manufacturer;
            ServerInfo.model        = data.model;
            ServerInfo.serial       = data.serial;
            ServerInfo.sku          = data.sku;
    
            api.post(url, ServerInfo).then(function (response) {
                console.log("Update Server Info Success !");
            })
            .catch(function (error) {
                console.log("Update Server Info Fall !", error);
            });
    
        });
    });
    
}