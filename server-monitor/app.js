const help = require('./core/help');
const cron = require('node-cron');

monitorServer = () => {
    help.process();
}

var taskMonitorServer = cron.schedule('0 * * * *', () =>  {
    monitorServer();
    console.log('Start monitoring server');
}, {
    scheduled: false
});

taskMonitorServer.start(); 