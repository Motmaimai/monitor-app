const help = require('./core/help');
const cron = require('node-cron');

initFunction = () => {
    help.serverInfo();
}

initFunction();

monitorServer = () => {
    help.process();
}

var taskMonitorServer = cron.schedule('0 * * * *', () =>  {
    monitorServer();
}, {
    scheduled: false
});

taskMonitorServer.start(); 