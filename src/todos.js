/**
 * In-memory todo store (enough to exercise request footprints).
 */
import { randomUUID } from "node:crypto";

/** @typedef {{ id: string, title: string, description: string, priority: 'low'|'medium'|'high', status: 'open'|'done', created_at: string, updated_at: string }} Todo */

/** @type {Todo[]} */
const todos = [];

export function listTodos({ status, priority, q } = {}) {
  return todos.filter((t) => {
    if (status && t.status !== status) return false;
    if (priority && t.priority !== priority) return false;
    if (q) {
      const needle = String(q).toLowerCase();
      const hay = `${t.title} ${t.description}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });
}

export function getTodo(id) {
  return todos.find((t) => t.id === id) || null;
}

export function createTodo({ title, description = "", priority = "medium" }) {
  const now = new Date().toISOString();
  const todo = {
    id: randomUUID(),
    title: String(title).trim(),
    description: String(description || ""),
    priority: ["low", "medium", "high"].includes(priority) ? priority : "medium",
    status: "open",
    created_at: now,
    updated_at: now,
  };
  todos.unshift(todo);
  return todo;
}

export function updateTodo(id, patch) {
  const todo = getTodo(id);
  if (!todo) return null;
  if (patch.title != null) todo.title = String(patch.title).trim();
  if (patch.description != null) todo.description = String(patch.description);
  if (patch.priority != null && ["low", "medium", "high"].includes(patch.priority)) {
    todo.priority = patch.priority;
  }
  if (patch.status != null && ["open", "done"].includes(patch.status)) {
    todo.status = patch.status;
  }
  todo.updated_at = new Date().toISOString();
  return todo;
}

export function completeTodo(id) {
  return updateTodo(id, { status: "done" });
}

export function deleteTodo(id) {
  const idx = todos.findIndex((t) => t.id === id);
  if (idx === -1) return false;
  todos.splice(idx, 1);
  return true;
}
