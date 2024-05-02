const fs = require('fs');

exports.writeLog = (fileName, body) => {
    var datetime = new Date();
    let nameFileJson = `logs/${fileName}-${datetime.toISOString().slice(0,10)}.json`;
    let dataSet = [];
    
    if (!fs.existsSync(nameFileJson)) {
        fs.writeFileSync(nameFileJson, JSON.stringify(null));
    }

    fs.readFile(nameFileJson, (err, data) => {
        if (err) throw err;
        dataSet = JSON.parse(data);
        if(dataSet == null || dataSet.length == 0){
            dataSet = [];
        }
        dataSet.push(body)
        let json = JSON.stringify(dataSet);

        fs.writeFileSync( nameFileJson, json);
    });
}

exports.errorLog = (body) => {
    this.writeLog('error', body);
}

exports.successLog = (body) => {
    this.writeLog('success', body);
}

exports.logMonitor = (status ,message) => {
    var datetime = new Date();
    let req = {
        time    : datetime.toDateString(),
        message : message,
        status  : status
    }

    this.writeLog('log-monitor', req);
}