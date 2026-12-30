import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();
// Monday 3:00 am in India (21:30 UTC on Sunday).
crons.cron("read jio.com and airtel.in", "30 21 * * 0", internal.sync.run, {});
export default crons;
