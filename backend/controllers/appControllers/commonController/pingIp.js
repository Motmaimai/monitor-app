const ping = require('ping');

const pingIp = async (req, res) => {
  try {
    // Return success resposne
    ping.promise.probe(req.params.ip4).then(function (data) {
      var msg = data.alive
        ? 'host ' + req.params.ip4 + ' is alive'
        : 'host ' + req.params.ip4 + ' is dead';
      return res.status(200).json({
        success: true,
        result: { ...data, ip4: data.host },
        message: msg,
      });
    });
  } catch (error) {
    // Server Error
    return res.status(500).json({
      success: false,
      result: null,
      message: error.message,
      error: error,
    });
  }
};

module.exports = pingIp;
