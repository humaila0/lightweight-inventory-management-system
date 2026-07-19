import { Router } from "express";
import db from "../db.js";

const router = Router();

router.get("/", (_req, res) => {
  const rows = db.prepare("SELECT * FROM suppliers ORDER BY name").all();
  res.json(rows);
});

router.get("/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM suppliers WHERE id = ?").get(req.params.id);
  if (!row) {
    return res.status(404).json({ error: "Supplier not found" });
  }
  res.json(row);
});

router.post("/", (req, res) => {
  const { name, contact_person, email, phone } = req.body;

  if (!name?.trim()) {
    return res.status(400).json({ error: "Supplier name is required" });
  }

  const result = db
    .prepare(
      `INSERT INTO suppliers (name, contact_person, email, phone)
       VALUES (?, ?, ?, ?)`
    )
    .run(
      name.trim(),
      (contact_person || "").trim(),
      (email || "").trim(),
      (phone || "").trim()
    );

  const supplier = db.prepare("SELECT * FROM suppliers WHERE id = ?").get(result.lastInsertRowid);
  res.status(201).json(supplier);
});

router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM suppliers WHERE id = ?").get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: "Supplier not found" });
  }

  const { name, contact_person, email, phone } = req.body;

  if (!name?.trim()) {
    return res.status(400).json({ error: "Supplier name is required" });
  }

  db.prepare(
    `UPDATE suppliers SET name = ?, contact_person = ?, email = ?, phone = ? WHERE id = ?`
  ).run(
    name.trim(),
    (contact_person || "").trim(),
    (email || "").trim(),
    (phone || "").trim(),
    req.params.id
  );

  const supplier = db.prepare("SELECT * FROM suppliers WHERE id = ?").get(req.params.id);
  res.json(supplier);
});

router.delete("/:id", (req, res) => {
  db.prepare("UPDATE products SET supplier_id = NULL WHERE supplier_id = ?").run(req.params.id);
  const result = db.prepare("DELETE FROM suppliers WHERE id = ?").run(req.params.id);

  if (result.changes === 0) {
    return res.status(404).json({ error: "Supplier not found" });
  }

  res.json({ message: "Supplier deleted" });
});

export default router;
