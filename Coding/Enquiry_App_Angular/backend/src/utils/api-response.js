function sendSuccess(res, data, message = 'Success', statusCode = 200) {
  return res.status(statusCode).json({
    error: [],
    result: true,
    data,
    message
  });
}

function sendFailure(res, statusCode, message, errors = []) {
  return res.status(statusCode).json({
    error: Array.isArray(errors) ? errors : [String(errors)],
    result: false,
    data: null,
    message
  });
}

module.exports = {
  sendSuccess,
  sendFailure
};
