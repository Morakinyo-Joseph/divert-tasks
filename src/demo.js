/**
 * Demo + playbook routes for Insider incidence / playbook testing.
 */
import { Router } from "express";
import * as insider from "insider-node";
import { randomUUID } from "node:crypto";

export function demoRouter({ debug }) {
  const router = Router();

  function requireDebug(req, res, next) {
    if (!debug) {
      res.status(404).json({ detail: "Not found." });
      return;
    }
    next();
  }

  router.use(requireDebug);

  /** Unhandled exception → one request footprint with stack_trace */
  router.get("/boom", (_req, _res) => {
    throw new Error("divert-tasks boom — insider-node Express demo 2026-08-16");
  });

  /** Manual notice folded into the request footprint (system_logs) */
  router.get("/notice", (_req, res) => {
    insider.captureLog("divert-tasks demo notice from /api/v1/demo/notice", {
      level: "warning",
      source: "divert-tasks.demo",
    });
    res.json({ detail: "captured" });
  });

  // --- Playbook fixtures ---

  router.post("/playbook/signups", (req, res) => {
    const { first_name, last_name, email } = req.body || {};
    res.status(201).json({
      id: randomUUID(),
      first_name: first_name || "Ada",
      last_name: last_name || "Lovelace",
      email: email || "ada@divert.test",
      organization: "DELL",
    });
  });

  router.post("/playbook/orders", (req, res) => {
    const { customer_name, item, amount_kobo } = req.body || {};
    res.status(201).json({
      order_id: randomUUID(),
      customer_name: customer_name || "Tunde",
      item: item || "laptop-stand",
      amount_kobo: amount_kobo ?? 250000,
      status: "placed",
    });
  });

  router.post("/playbook/orders/:orderId/fulfill", (req, res) => {
    res.json({
      order_id: req.params.orderId,
      status: "fulfilled",
      courier: (req.body && req.body.courier) || "bike-1",
    });
  });

  router.post("/playbook/payments/fail", (req, res) => {
    res.status(402).json({
      detail: "payment_required",
      email: (req.body && req.body.email) || "payer@divert.test",
      amount_kobo: (req.body && req.body.amount_kobo) ?? 99000,
    });
  });

  router.post("/playbook/kyc/submit", (req, res) => {
    res.json({
      id: randomUUID(),
      full_name: (req.body && req.body.full_name) || "User",
      document_type: (req.body && req.body.document_type) || "nin",
      status: "submitted",
    });
  });

  router.get("/playbook/ping", (_req, res) => {
    res.json({ pong: true });
  });

  return router;
}
