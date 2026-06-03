require('dotenv').config();

const app = require('./app');
const { initializeDatabase } = require('./config/database');

const port = Number(process.env.PORT || 5000);

async function bootstrap() {
  try {
    await initializeDatabase();

    app.listen(port, () => {
      console.log(`Enquiry backend server is running on http://localhost:${port}`);
    });
  } catch (error) {
    console.error('Failed to start backend server:', error);
    process.exit(1);
  }
}

bootstrap();
