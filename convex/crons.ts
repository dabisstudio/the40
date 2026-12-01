import { cronJobs } from "convex/server";
import { makeFunctionReference } from "convex/server";

const crons = cronJobs();

// Autonomous premiere tick: flip due cities, mail watchers, prune presence.
crons.interval("premiere tick", { minutes: 5 }, makeFunctionReference<"action">("premieres:tick"), {});

export default crons;
