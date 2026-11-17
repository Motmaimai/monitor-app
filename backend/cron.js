const mongoose = require('mongoose');
const UpsHistory = mongoose.model('UpsHistory');
const Ups = mongoose.model('Ups');
const Device = mongoose.model('Device');
const Alert = mongoose.model('Alert');
const Nvr = mongoose.model('Nvr');
const NvrChannelLog = mongoose.model('NvrChannelLog');
const NvrChannelState = mongoose.model('NvrChannelState');

const AxiosDigestAuth = require('@mhoc/axios-digest-auth').default;
const convert = require('xml-js');
const { switchTrueFalse } = require('@/utils/helpers');
const { sendNvrStatusEmail } = require('@/utils/email');

const cron = require('node-cron');
const snmp = require('net-snmp');
const ping = require('ping');

exports.taskMonitorUps = cron.schedule(
  '0 * * * *',
  () => {
    console.log('Start Job');
    upsHistorySchema();
    console.log('End Start Job');
  },
  {
    scheduled: false,
  }
);

exports.taskAlert = cron.schedule(
  '* * * * *',
  () => {
    console.log('Start Job');
    alertSchema();
    console.log('End Start Job');
  },
  {
    scheduled: false,
  }
);

exports.taskMonitorNvrChannels = cron.schedule(
  '* * * * *',
  async () => {
    nvrChannelSchema();
  },
  { scheduled: true }
);

const upsHistorySchema = async () => {
  const sort = 'desc';
  const result = await Ups.find({ removed: false }).sort({ created: sort }).populate();
  result.forEach((element) => {
    const target = element.ip4; // Replace with the IP address of your ups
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
        return;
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
  });
};

const alertSchema = async () => {
  const sort = 'desc';
  const devices = await Device.find({ removed: false, isAlert: true })
    .sort({ created: sort })
    .populate();

  devices.forEach(async (item) => {
    ping.promise
      .probe(item.ip4, {
        timeout: 10,
      })
      .then(async function (data) {
        // let status = item.status;
        await Alert({
          ip4: item.ip4,
          type: item.type,
          ping: data,
          status: data.alive ? 'success' : 'error',
          device: item._id,
        }).save();
      });
  });
};

const nvrChannelSchema = async () => {
  try {
    const nvrs = await Nvr.find({ removed: false });
    
    for (const nvr of nvrs) {
      const currentChannels = await fetchChannelsForNvr(nvr);
      if (currentChannels === null) continue;

      // Only reconcile states after successfully fetching a valid channel list.
      const staleStateFilter = { nvrId: nvr._id };
      if (currentChannels.length > 0) {
        staleStateFilter.$nor = currentChannels.map(channel => ({
          channelId: channel.channelId,
          channelIp: channel.channelIp,
        }));
      }
      await NvrChannelState.deleteMany(staleStateFilter);
      
      for (const channel of currentChannels) {
        // 1. Kiểm tra trạng thái cũ trong DB
        const oldState = await NvrChannelState.findOne({ 
          nvrId: channel.nvrId, 
          channelId: channel.channelId,
          channelIp: channel.channelIp,
        });

        // 2. Nếu chưa có state hoặc status thay đổi -> Lưu log
        if (!oldState || oldState.status !== channel.status) {
          // Lưu vào Log lịch sử
          await new NvrChannelLog({
            nvrId: channel.nvrId,
            nvrIp: channel.nvrIp,
            channelId: channel.channelId,
            channelName: channel.channelName,
            channelIp: channel.channelIp,
            status: channel.status
          }).save();
          if(!channel.status){
            // Gửi email thông báo nếu trạng thái thay đổi
            await sendNvrStatusEmail(channel);
          }
          // Cập nhật State hiện tại
          await NvrChannelState.findOneAndUpdate(
            { nvrId: channel.nvrId, channelId: channel.channelId, channelIp: channel.channelIp },
            { 
              $set: { 
                status: channel.status, 
                updated: new Date(),
                nvrIp: channel.nvrIp,
                channelName: channel.channelName,
              } 
            },
            { upsert: true, new: true }
          );
          console.log(`Channel ${channel.channelId} thay đổi sang: ${channel.status ? 'Online' : 'Offline'}`);
        }
      }
    }
    console.log('--- Hoàn thành kiểm tra ---');
  } catch (err) {
    console.error('Lỗi cron NVR channel:', err);
  }
};

const fetchChannelsForNvr = async (nvr) => {
  try {
    const digestAuth = new AxiosDigestAuth({
      username: nvr.login_username,
      password: nvr.login_password,
    });

    const [resInfo, resStatus] = await Promise.all([
      digestAuth.request({ method: 'GET', url: `http://${nvr.ip4}/ISAPI/ContentMgmt/InputProxy/channels` }),
      digestAuth.request({ method: 'GET', url: `http://${nvr.ip4}/ISAPI/ContentMgmt/InputProxy/channels/status` })
    ]);

    const infoRoot = convert.xml2js(resInfo.data, { compact: true }).InputProxyChannelList;
    const statusRoot = convert.xml2js(resStatus.data, { compact: true }).InputProxyChannelStatusList;
    if (!infoRoot || !statusRoot) {
      throw new Error('Invalid NVR channel response');
    }
    const asArray = value => value == null ? [] : Array.isArray(value) ? value : [value];
    const infoList = asArray(infoRoot.InputProxyChannel);
    const statusList = asArray(statusRoot.InputProxyChannelStatus);
    if (infoList.some(info => !info.id?._text)) {
      throw new Error('NVR channel response is missing a channel ID');
    }

    return infoList.map(info => {
      const statusItem = statusList.find(s => s.id?._text === info.id?._text);
      return {
        nvrId: nvr._id, // Quan trọng để lưu vào DB
        nvrIp: nvr.ip4,
        channelId: info.id?._text,
        channelName: info.name?._text,
        status: switchTrueFalse(statusItem?.online?._text),
        channelIp: info.sourceInputPortDescriptor?.ipAddress?._text || null,
      };
    });
  } catch (err) {
    console.error(`Lỗi NVR ${nvr.ip4}:`, err.message);
    return null;
  }
};
