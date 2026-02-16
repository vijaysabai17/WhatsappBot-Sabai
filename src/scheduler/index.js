import cron from 'node-cron';
import { runReportCycle } from '../aggregator/index.js';
import config from '../config.js';
import logger from '../utils/logger.js';

export function startScheduler() {
  const cronExpression = config.CRON_SCHEDULE;
  const timezone = config.TIMEZONE;

  logger.info(`Scheduling daily report: "${cronExpression}" in timezone ${timezone}`);

  const task = cron.schedule(cronExpression, async () => {
    logger.info('Scheduled report triggered');
    try {
      await runReportCycle('scheduled');
    } catch (err) {
      logger.error(`Scheduled report failed: ${err.message}`, { stack: err.stack });
    }
  }, {
    scheduled: true,
    timezone,
  });

  return task;
}
