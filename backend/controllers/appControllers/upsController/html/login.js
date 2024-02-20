const axios = require('axios');
const qs = require('qs');
const mongoose = require('mongoose');
const Model = mongoose.model('Ups');
const { parse } = require('node-html-parser');

const login = async (req, res) => {
  try {
    const model = await Model.findOne({ _id: req.params.id, removed: false }).populate(
      'createdBy',
      'name'
    );

    let data = qs.stringify({
      prefLanguage: model.pref_language,
      login_username: model.login_username,
      login_password: model.login_password,
      submit: model.login_submit,
    });
    let config = {
      method: 'post',
      maxBodyLength: Infinity,
      url: model.login_url,
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Cookie: 'APC=',
      },
      data: data,
    };

    axios
      .request(config)
      .then((response) => {
        html = response.data;

        const root = parse(html);

        // Find the form element
        const formElement = root.querySelector('form');

        if (formElement) {
          // Get the value of the action attribute
          const actionAttributeValue = formElement.getAttribute('action');

          if (actionAttributeValue) {
            result = actionAttributeValue;
            return res.status(200).json({
              success: true,
              result,
              message: 'Login html site : ' + model.login_url,
            });
          } else {
            return res.status(500).json({
              success: false,
              result: null,
              message: 'Action attribute not found in the form element',
            });
          }
        } else {
          return res.status(500).json({
            success: false,
            result: null,
            message: 'Form element not found in the HTML document',
          });
        }
      })
      .catch((error) => {
        return res.status(500).json({
          success: false,
          result: null,
          message: error.message,
          error: error,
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

module.exports = login;
