import dotenv from 'dotenv';
dotenv.config();

const config = {
  GOOGLE_SHEET_ID: process.env.GOOGLE_SHEET_ID,
  WHATSAPP_GROUP_JID: process.env.WHATSAPP_GROUP_JID,
  CRON_SCHEDULE: process.env.CRON_SCHEDULE || '0 9 * * *',
  TIMEZONE: process.env.TIMEZONE || 'Asia/Kolkata',
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
};

const required = ['GOOGLE_SHEET_ID', 'WHATSAPP_GROUP_JID'];

for (const key of required) {
  if (!config[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

export default config;
