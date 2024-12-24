const si = require('systeminformation');
const fs = require('fs');
const cron = require('node-cron');
const path = require('path');
const { parse } = require("csv-parse");
const api = require('./api/api');
//joining path of directory 
const directoryPath = path.join(__dirname, 'logs');
// ---------------------------------------------------------------------------

fs.watch(directoryPath, (eventType, fileName) => {
    if (eventType === 'rename' && fileName) {
        console.log(`File added or removed: ${fileName}`);
        // You can check here whether the file exists to determine if it was added
        const filePath = `${directoryPath}/${fileName}`;
        setTimeout(() => {
            if(fileName.includes("tracking_tables_")){
                readFile(filePath, fileName)
            }
        }, 3000)
    }
});

function moveFiles(sourceDir, destinationDir) {
    fs.readdir(sourceDir, (err, files) => {
        if (err) {
            console.error('Error reading source directory:', err);
            return;
        }

        // Loop through all files in the source directory
        files.forEach(file => {
            if(file.includes("tracking_tables_")){
                const sourceFile = path.join(sourceDir, file);
                const destinationFile = path.join(destinationDir, file);

                // Move file
                fs.rename(sourceFile, destinationFile, err => {
                    if (err) {
                        console.error('Error moving file:', err);
                    } else {
                        console.log(`Successfully moved ${file}`);
                    }
                });
            }
        });
    });
}

function readFile(filePath, fileName) {
    console.log("Start read file");
    var dateTime = new Date();
    let url_history = '/table-history/create';
    let url_info = '/database-info/upsert';
    try {
        if (fs.existsSync(filePath)) {
            fs.createReadStream(filePath)
            .pipe(parse({ delimiter: ",", from_line: 3 }))
            .on("data", function (row) {
                let history = {
                    dateCheck : dateTime.toDateString(),
                    fileCheck :fileName,
                    name : row[0],
                    numberRow : row[1],
                    totalSpace : row[4],
                    usedSpace : row[5],
                }
                let info = {
                    tableName : row[0],
                    numberRow : row[1],
                    totalSpace : row[4],
                    usedSpace : row[5],
                }

                api.post(url_history, history).then(function (response) {
                    console.log("Update Table Info Success !");
                })
                .catch(function (error) {
                    console.log("Update Table Info Fall !", error);
                });

                api.post(url_info, info).then(function (response) {
                    console.log("Update Database Info Success !");
                })
                .catch(function (error) {
                    console.log("Update Database Info Fall !", error);
                });
            })
            .on("end", function () {
                var folderName = `backups/${dateTime.toISOString().slice(0,10)}`;
                if (!fs.existsSync(folderName)) {
                    fs.mkdirSync(folderName);
                }
                // moveFiles('logs', folderName);
            })
            .on("error", function (error) {
                console.log('Check err : ', error.message);
            });
        } else {
            console.log(`File removed: ${fileName}`);
        }
    } catch (error) {
        console.log("Error");
    }
}
// ---------------------------------------------------------------------------

taskCheckFileSize = () => {
    var datetime = new Date();
    let nameFileJson = `logs/file-size-${datetime.toISOString().slice(0,10)}.json`;

    if (!fs.existsSync(nameFileJson)) {
        fs.writeFileSync(nameFileJson, JSON.stringify(null));
    }

    fs.readFile(nameFileJson, (err, data) => {
        if (err) throw err;

        let promise = new Promise(function(resolve, reject) {
            resolve();
            reject();
        });
    
        promise.then(function(){
            // File Size
            si.fsSize()
            .then(data => {
                let json = JSON.stringify(data);
                fs.writeFileSync( nameFileJson, json);
            })
        });
        
    });
}

taskCheckList = () => {
    var datetime = new Date();
	let nameFileJson = `logs/${datetime.toISOString().slice(0,10)}.json`;
	
    let dataSet = [];
    let hour = `${datetime.getHours()}h-${datetime.getMinutes()}`;
    
    if (!fs.existsSync(nameFileJson)) {
        fs.writeFileSync(nameFileJson, JSON.stringify(null));
    }
    fs.readFile(nameFileJson, (err, data) => {
        if (err) throw err;
        dataSet = JSON.parse(data);
        if(dataSet == null || dataSet.length == 0){
            dataSet = [];
        }
    
        let row = {
            time : hour,
            cpu : '',
            ram : '',
        }
    
        let promise = new Promise(function(resolve, reject) {
            resolve();
            reject();
        });
    
        promise.then(function(){
            // CPU
            si.currentLoad()
            .then(data => {
                row.cpu = Number(data.currentLoad).toFixed(1);
            })
            .catch(error => {
                row.cpu = 'Not fount';
            });
            // Memory RAM
            si.mem()
            .then(data => {
                let per = Number(((data.used/data.total)*100).toFixed(1));
                row.ram = per;
                dataSet.push(row);
                let json = JSON.stringify(dataSet);
                fs.writeFileSync( nameFileJson, json);
            })
            .catch(error => {
                row.ram = 'Not fount';
            });
            
        });
    
    });
}

exportExcel = () => {
 var datetime = new Date();
	let nameFileJson = `logs/${datetime.toISOString().slice(0,10)}.json`;
	let nameFileCsv = `logs/${datetime.toISOString().slice(0,10)}.csv`;
    fs.readFile(nameFileJson, (err, data) => {
        let enter = '\n';
        let fileData = '';
        if (err) throw err;
        if (fs.existsSync(nameFileJson)) {
            
            dataSet = JSON.parse(data);
            if(dataSet != null){
                dataSet.forEach(element => {
                    fileData += `${element.time},${element.cpu},${element.ram}${enter}`;
                });
                fs.writeFileSync(nameFileCsv, fileData);
            }
        }
    });
}


var task = cron.schedule('0,30 * * * *', () =>  {
    taskCheckList();
    console.log('stopped task');
}, {
    scheduled: false
});

var taskExport = cron.schedule('1 17 * * *', () =>  {
    exportExcel();
    console.log('stopped taskExport');
}, {
    scheduled: false
});

var taskCheckFSize = cron.schedule('45 7 * * *', () =>  {
    taskCheckFileSize();
    console.log('stopped taskCheckFileSize');
}, {
    scheduled: false
});

task.start(); 
taskExport.start(); 
taskCheckFSize.start();