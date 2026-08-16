/**
 * Insider init — mirror of linear-tasks/linear_tasks/insider_init.py
 */
import * as insider from "insider-node";
import {
  ExpressIntegration,
  LoggingIntegration,
} from "insider-node";

export function initInsider() {
  const dsn = process.env.INSIDER_DSN || null;
  if (!dsn) {
    console.warn("[divert-tasks] INSIDER_DSN unset — SDK disabled");
    return null;
  }

  const debug =
    ["1", "true", "yes"].includes(
      String(process.env.INSIDER_DEBUG || "").toLowerCase(),
    );
  const environment = process.env.INSIDER_ENVIRONMENT || "development";
  const release = process.env.INSIDER_RELEASE || null;

  return insider.init({
    dsn,
    environment,
    release,
    debug,
    enableLogs: true,
    sendDefaultPii: true,
    ignorePaths: ["/health", "/favicon.ico"],
    framework: "express",
    serviceName: "divert-tasks",
    integrations: [new ExpressIntegration(), new LoggingIntegration()],
  });
}
