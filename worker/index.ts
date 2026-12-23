import handler from "vinext/server/fetch-handler";
import { publishDueArticles } from "../app/lib/scheduler/publish-due-articles";

type WorkerEnv = {
  FIREBASE_SERVICE_ACCOUNT?: string;
};

type WorkerContext = {
  waitUntil(promise: Promise<unknown>): void;
};

type ScheduledEvent = {
  scheduledTime: number;
  cron: string;
  noRetry?: () => void;
};

export default {
  fetch(request: Request, env: any, ctx: any) {
    return handler.fetch(request, env, ctx);
  },

  scheduled(
    controller: ScheduledEvent,
    env: WorkerEnv,
    ctx: WorkerContext,
  ) {
    if (!env.FIREBASE_SERVICE_ACCOUNT) {
      console.error(
        "Scheduled publishing skipped: FIREBASE_SERVICE_ACCOUNT secret is not configured.",
      );
      controller.noRetry?.();
      return;
    }

    ctx.waitUntil(publishDueArticles(env.FIREBASE_SERVICE_ACCOUNT));
  },
};
