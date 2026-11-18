// Queue NVR channel events through the same opt-in policy and templates as incidents.
module.exports.sendNvrStatusEmail = channel => require('../services/alertEmail').enqueueNvr(channel);
