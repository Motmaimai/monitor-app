const mongoose = require('mongoose');
const UpsHistory = mongoose.model('UpsHistory');
const Ups = mongoose.model('Ups');

const cron = require('node-cron');
const snmp = require('net-snmp');

exports.taskMonitorUps = cron.schedule(
  '0,30 * * * *',
  () => {
    console.log('Start Job');
    upsHistorySchema();
    console.log('End Start Job');
  },
  {
    scheduled: false,
  }
);

const upsHistorySchema = async () => {
  const sort = 'desc';
  const result = await Ups.find({ removed: false }).sort({ created: sort }).populate();
  console.log('Ups Length : ', result.length);
  result.forEach((element) => {
    const target = element.ip4; // Replace with the IP address of your ups
    console.log('Start SNMP ', target);
    const oids = [
      '1.3.6.1.4.1.318.1.1.1.2.3.1.0',
      '1.3.6.1.4.1.318.1.1.1.2.3.2.0',
      '1.3.6.1.4.1.318.1.1.1.2.2.3.0',
      '1.3.6.1.4.1.318.1.1.1.2.2.4.0',
      '1.3.6.1.4.1.318.1.1.1.3.2.1.0',
      '1.3.6.1.4.1.318.1.1.1.3.2.4.0',
      '1.3.6.1.4.1.318.1.1.1.3.2.5.0',
      '1.3.6.1.4.1.318.1.1.1.4.2.1.0',
      '1.3.6.1.4.1.318.1.1.1.4.2.2.0',
      '1.3.6.1.4.1.318.1.1.1.4.2.3.0',
      '1.3.6.1.4.1.318.1.1.1.4.2.4.0',
      '1.3.6.1.4.1.318.1.1.1.8.1.0',
      '1.3.6.1.4.1.318.1.1.1.7.2.3.0',
      '1.3.6.1.4.1.318.1.1.1.7.2.4.0',
    ]; // Replace with the IP address of your ups
    const community = element.read_community; // Replace with your SNMP community string

    const session = snmp.createSession(target, community); // Create an SNMP session

    session.get(oids, (error, varbinds) => {
      if (error) {
        session.close();
      }
      const history = {
        ip4: target,
        ups: element._id,
        battery: {
          capacity: varbinds[0].value,
          temperature: varbinds[1].value,
          runtime: varbinds[2].value,
          replace: varbinds[3].value,
        },
        input: {
          voltage: varbinds[4].value,
          frequency: varbinds[5].value,
          reason: varbinds[6].value,
        },
        output: {
          voltage: varbinds[7].value,
          frequency: varbinds[8].value,
          load: varbinds[9].value,
          current: varbinds[10].value,
        },
        diagnostics: {
          comms: varbinds[11].value,
          test_result: varbinds[12].value,
          test_date: varbinds[13].value,
        },
      };
      const saveHistory = new UpsHistory(history).save();
      // Close the SNMP session
      session.close();
    });
    console.log('End SNMP ', target);
  });
};
