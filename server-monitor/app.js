const help = require('./core/help');
const cron = require('node-cron');

initFunction = () => {
    help.serverInfo();
}

initFunction();

monitorServer = () => {
    help.process();
}

var taskMonitorServer = cron.schedule('* * * * *', () =>  {
    monitorServer();
}, {
    scheduled: false
});

taskMonitorServer.start(); 