import { SchedulerService } from '../services/schedulerService';

export async function initializeScheduler() {
  const enableScheduler = process.env.ENABLE_SCHEDULER !== 'false';
  
  if (enableScheduler) {
    await (await SchedulerService.getInstance()).startScheduler();
  } else {
    console.log('Scheduler is disabled via environment variable');
  }
}

export function getSchedulerStatus() {
  return SchedulerService.getInstance().then(s => s.getStatus());
}

export async function triggerPipelineForUser(userId: string) {
  return (await SchedulerService.getInstance()).runPipelineForUser(userId);
}

export async function triggerDailyPipeline() {
  return (await SchedulerService.getInstance()).runDailyPipeline();
}
