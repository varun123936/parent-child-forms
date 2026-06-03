const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const enquiryRoutes = require('./routes/enquiry.routes');
const authRoutes = require('./routes/auth.routes');
const { sendFailure } = require('./utils/api-response');

const app = express();

const corsOrigin = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
  : '*';

app.use(cors({ origin: corsOrigin }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({
    error: [],
    result: true,
    data: {
      status: 'ok',
      timestamp: new Date().toISOString()
    },
    message: 'Backend is running'
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/Enquiry', enquiryRoutes);

app.use((req, res) => {
  return sendFailure(res, 404, 'Route not found');
});

app.use((error, req, res, next) => {
  if (error && error.code === 'ER_DUP_ENTRY') {
    return sendFailure(res, 409, 'Duplicate value violation', [error.sqlMessage || error.message]);
  }

  if (error && error.code === 'ER_NO_REFERENCED_ROW_2') {
    return sendFailure(res, 400, 'Invalid categoryId/statusId reference', [error.sqlMessage || error.message]);
  }

  if (error && error.code === 'ER_ROW_IS_REFERENCED_2') {
    return sendFailure(res, 409, 'Record is in use by enquiries and cannot be deleted', [
      error.sqlMessage || error.message
    ]);
  }

  return sendFailure(res, 500, 'Internal server error', [error && error.message ? error.message : 'Unknown error']);
});

module.exports = app;
