const { PrismaClient } = require('@prisma/client');

const envDbUrl = process.env.DATABASE_URL;
const resolvedDbUrl =
  (envDbUrl && !envDbUrl.includes('34.93.102.183') ? envDbUrl : null) ||
  process.env.POSTGRES_PRISMA_URL ||
  process.env.POSTGRES_URL ||
  envDbUrl;

const globalForPrisma = global;
const prisma =
  globalForPrisma.prisma ||
  new PrismaClient(
    resolvedDbUrl ? { datasources: { db: { url: resolvedDbUrl } } } : undefined
  );

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

// Intercept Notification creations to send to Knock
prisma.$use(async (params, next) => {
  const result = await next(params);
  
  if (params.model === 'Notification' && (params.action === 'create' || params.action === 'createMany')) {
    const triggerKnock = async (data) => {
      const secretKey = process.env.KNOCK_SECRET_API_KEY;
      if (!secretKey) return;
      
      try {
        const axios = require('axios');
        await axios.post('https://api.knock.app/v1/workflows/in-app-feed/trigger', {
          recipients: [data.userId],
          data: {
            title: data.title,
            message: data.message,
            urlData: data.data || {}
          }
        }, {
          headers: {
            'Authorization': `Bearer ${secretKey}`,
            'Content-Type': 'application/json'
          }
        });
      } catch (err) {
        console.error('Knock API Error:', err);
      }
    };

    if (params.action === 'create') {
      await triggerKnock(params.args.data);
      try {
        const { sendDirectPushNotification } = require('../backend/utils/fcm');
        await sendDirectPushNotification(params.args.data.userId, params.args.data.title, params.args.data.message, params.args.data.data || {});
      } catch (err) {
        console.error('Direct FCM Error:', err);
      }
    } else if (params.action === 'createMany') {
      const records = Array.isArray(params.args.data) ? params.args.data : [params.args.data];
      await Promise.all(records.map(async (record) => {
        await triggerKnock(record);
        try {
          const { sendDirectPushNotification } = require('../backend/utils/fcm');
          await sendDirectPushNotification(record.userId, record.title, record.message, record.data || {});
        } catch (err) {
          console.error('Direct FCM Error:', err);
        }
      }));
    }
  }

  return result;
});

module.exports = prisma;
