const system = require('./module/system');
const network = require('./module/network');
const help = require('./core/help');
const action = require('./module/action/manager');
const battery = require('./module/battery');
const { wsServer } = require('./websocket/manager')


// battery.battery().then(data => console.log(data));

// A new client connection request received
// wsServer.on('connection', function(connection) {
//     // Store the new connection and handle messages
//     console.log(`Recieved a new connection.`);
//     // User disconnected
//     setInterval(
//       () => connection.send(JSON.stringify(help.device())),
//       3000
//     )
//     connection.on('close', () => handleDisconnect(userId));
// });


// system.system()

// network.networkInterfaces('default');