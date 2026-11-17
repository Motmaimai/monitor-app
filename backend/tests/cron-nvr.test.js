const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

async function runMonitor(infoRoot, { fail = false } = {}) {
  const states = [
    { nvrId: 'nvr-1', channelId: '1', channelIp: '10.0.0.1' },
    { nvrId: 'nvr-1', channelId: '2', channelIp: '10.0.0.2' },
    { nvrId: 'nvr-2', channelId: '2', channelIp: '10.0.0.2' },
  ];
  let deletes = 0;
  const models = {
    Nvr: { find: async () => [{ _id: 'nvr-1', ip4: '10.0.0.100' }] },
    NvrChannelState: {
      findOne: async () => ({ status: true }),
      deleteMany: async filter => {
        deletes++;
        for (let i = states.length - 1; i >= 0; i--) {
          const state = states[i];
          if (state.nvrId === filter.nvrId && !filter.$nor?.some(
            channel => channel.channelId === state.channelId && channel.channelIp === state.channelIp
          )) states.splice(i, 1);
        }
      },
    },
  };
  const dependencies = {
    mongoose: { model: name => models[name] },
    '@mhoc/axios-digest-auth': { default: class {
      async request({ url }) {
        if (fail) throw new Error('NVR unreachable');
        return { data: url.endsWith('/status')
          ? { InputProxyChannelStatusList: {} }
          : infoRoot };
      }
    } },
    'xml-js': { xml2js: value => value },
    '@/utils/helpers': { switchTrueFalse: () => true },
    '@/utils/email': {},
    'node-cron': { schedule: () => ({}) },
    'net-snmp': {},
    ping: {},
  };
  const context = vm.createContext({
    require: name => {
      assert.ok(name in dependencies, `Unexpected dependency: ${name}`);
      return dependencies[name];
    },
    exports: {},
    console: { log() {}, error() {} },
  });
  vm.runInContext(readFileSync(join(__dirname, '../cron.js'), 'utf8') +
    '\nexports.runMonitor = nvrChannelSchema;', context);
  await context.exports.runMonitor();
  return { states, deletes };
}

test('removes missing channels and preserves other NVRs with a single channel response', async () => {
  const { states, deletes } = await runMonitor({ InputProxyChannelList: {
    InputProxyChannel: { id: { _text: '1' }, sourceInputPortDescriptor: { ipAddress: { _text: '10.0.0.1' } } },
  } });
  assert.equal(deletes, 1);
  assert.deepEqual(states.map(state => [state.nvrId, state.channelId]), [['nvr-1', '1'], ['nvr-2', '2']]);
});

test('a valid empty list removes all states for only the polled NVR', async () => {
  const { states } = await runMonitor({ InputProxyChannelList: {} });
  assert.deepEqual(states.map(state => state.nvrId), ['nvr-2']);
});

test('request failures preserve states', async () => {
  const { states, deletes } = await runMonitor({}, { fail: true });
  assert.equal(deletes, 0);
  assert.equal(states.length, 3);
});

test('unexpected responses preserve states', async () => {
  const { deletes } = await runMonitor({ ResponseStatus: {} });
  assert.equal(deletes, 0);
});

test('channels missing IDs preserve states', async () => {
  const { deletes } = await runMonitor({ InputProxyChannelList: { InputProxyChannel: { name: { _text: 'Camera' } } } });
  assert.equal(deletes, 0);
});
