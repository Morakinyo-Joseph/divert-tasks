import "dotenv/config";
import express from "express";
import * as insider from "insider-node";
import {
  expressRequestHandler,
  expressErrorHandler,
} from "insider-node/express";
import { initInsider } from "./insider.js";
import {
  listTodos,
  getTodo,
  createTodo,
  updateTodo,
  completeTodo,
  deleteTodo,
} from "./todos.js";
import { demoRouter } from "./demo.js";

const DEBUG = ["1", "true", "yes"].includes(
  String(process.env.DEBUG || "true").toLowerCase(),
);
const PORT = Number(process.env.PORT || 3001);

initInsider();

const app = express();
app.use(express.json());
app.use(expressRequestHandler());

app.get("/health", (_req, res) => {
  res.json({
    ok: true,
    service: "divert-tasks",
    sdk: Boolean(insider.getClient()),
  });
});

app.get("/api/v1/todos", (req, res) => {
  const items = listTodos({
    status: req.query.status,
    priority: req.query.priority,
    q: req.query.q,
  });
  res.json({ count: items.length, results: items });
});

app.post("/api/v1/todos", (req, res) => {
  const title = req.body?.title;
  if (!title || !String(title).trim()) {
    res.status(400).json({ detail: "title is required" });
    return;
  }
  const todo = createTodo({
    title,
    description: req.body?.description,
    priority: req.body?.priority,
  });
  insider.captureLog(`todo created: ${todo.title}`, {
    level: "info",
    source: "divert-tasks.todos",
  });
  res.status(201).json(todo);
});

app.get("/api/v1/todos/:id", (req, res) => {
  const todo = getTodo(req.params.id);
  if (!todo) {
    res.status(404).json({ detail: "Not found." });
    return;
  }
  res.json(todo);
});

app.patch("/api/v1/todos/:id", (req, res) => {
  const todo = updateTodo(req.params.id, req.body || {});
  if (!todo) {
    res.status(404).json({ detail: "Not found." });
    return;
  }
  res.json(todo);
});

app.post("/api/v1/todos/:id/complete", (req, res) => {
  const todo = completeTodo(req.params.id);
  if (!todo) {
    res.status(404).json({ detail: "Not found." });
    return;
  }
  res.json(todo);
});

app.delete("/api/v1/todos/:id", (req, res) => {
  if (!deleteTodo(req.params.id)) {
    res.status(404).json({ detail: "Not found." });
    return;
  }
  res.status(204).end();
});

app.use("/api/v1/demo", demoRouter({ debug: DEBUG }));

app.use(expressErrorHandler());
app.use((err, _req, res, _next) => {
  const code = res.statusCode >= 400 ? res.statusCode : 500;
  res.status(code).json({
    error: err.message || "Internal Server Error",
  });
});

const server = app.listen(PORT, "127.0.0.1", () => {
  console.log(`divert-tasks listening on http://127.0.0.1:${PORT}`);
  console.log(`  health:  http://127.0.0.1:${PORT}/health`);
  console.log(
    `  insider: ${insider.getClient() ? "enabled" : "disabled (set INSIDER_DSN)"}`,
  );
});

async function shutdown() {
  await insider.flush(2);
  await insider.close(2);
  server.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
