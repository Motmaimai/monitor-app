const { exec } = require("child_process");
// Function to shut down the PC
exports.shutdown = () => {
  exec("shutdown /s /t 0", (error, stdout, stderr) => {
    if (error) {
      console.error(`Error shutting down: ${error.message}`);
      return;
    }
    console.log(`Shutdown command executed successfully: ${stdout}`);
  });
}

// Function to restart the PC
exports.restart = () => {
  exec("shutdown /r /t 0", (error, stdout, stderr) => {
    if (error) {
      console.error(`Error restarting: ${error.message}`);
      return;
    }
    console.log(`Restart command executed successfully: ${stdout}`);
  });
}

// Function to stop the service
exports.stopService = (serviceName) => {
  const stopCommand = `Stop-Service -Name ${serviceName}`;
  exec(`powershell.exe -Command "${stopCommand}"`, (error, stdout, stderr) => {
    if (error) {
      log.errorLog(`Error stopping service: ${stderr}`);
    } else {
      log.successLog(`Service stopped: ${stdout}`);
    }
  });
};

// Function to start the service
exports.startService = (serviceName) => {
  const startCommand = `Start-Service -Name ${serviceName}`;
  exec(`powershell.exe -Command "${startCommand}"`, (error, stdout, stderr) => {
    if (error) {
      log.errorLog(`Error starting service: ${stderr}`);
    } else {
      log.successLog(`Service started: ${stdout}`);
    }
  });
};

// Function to check the number of requests accessing a process
exports.checkProcessRequests = (processName) => {
  // Construct the command to get the tasklist
  const command = `tasklist /FI "IMAGENAME eq ${processName}.exe" /FO CSV`;

  // Execute the command
  exec(command, (error, stdout, stderr) => {
    if (error) {
      console.error(`Error executing command: ${error.message}`);
      return;
    }

    // Parse the CSV output to get the number of requests
    const lines = stdout.split('\n');
    const processInfo = lines[2]; // Assuming the relevant information is in the third line

    if (processInfo) {
      const fields = processInfo.split(',');
      const requests = parseInt(fields[4], 10); // Assuming the number of requests is in the fifth column

      console.log(`Number of requests for ${processName}: ${requests}`);
    } else {
      console.log(`Process ${processName} not found.`);
    }
  });
}

exports.ping = (ip, callback) => {
  const pingCommand = `ping ${ip}`;
  exec(`powershell.exe -Command "${pingCommand}"`, (error, stdout, stderr) => {
    if (error) {
      callback(`Error ping : ${stderr}`)
    } else {
      callback(stdout);
    }
  });
}
