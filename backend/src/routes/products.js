import { Router } from "express";
import db from "../db.js";

const router = Router();

router.get("/", (req, res) => {
  const search = (req.query.search || "").trim();
  let rows;

  if (search) {
    const term = `%${search}%`;
    rows = db
      .prepare(
        `SELECT p.*, s.name AS supplier_name
         FROM products p
         LEFT JOIN suppliers s ON s.id = p.supplier_id
         WHERE p.name LIKE ? OR p.sku LIKE ? OR p.category LIKE ?
         ORDER BY p.name`
      )
      .all(term, term, term);
  } else {
    rows = db
      .prepare(
        `SELECT p.*, s.name AS supplier_name
         FROM products p
         LEFT JOIN suppliers s ON s.id = p.supplier_id
         ORDER BY p.name`
      )
      .all();
  }

  res.json(rows);
});

router.get("/:id", (req, res) => {
  const row = db
    .prepare(
      `SELECT p.*, s.name AS supplier_name
       FROM products p
       LEFT JOIN suppliers s ON s.id = p.supplier_id
       WHERE p.id = ?`
    )
    .get(req.params.id);

  if (!row) {
    return res.status(404).json({ error: "Product not found" });
  }

  res.json(row);
});

router.post("/", (req, res) => {
  const { name, sku, category, price, quantity, reorder_level, supplier_id } = req.body;

  if (!name?.trim() || !sku?.trim()) {
    return res.status(400).json({ error: "Product name and SKU are required" });
  }

  const qty = Number(quantity ?? 0);
  const reorder = Number(reorder_level ?? 0);
  const productPrice = Number(price ?? 0);

  if (Number.isNaN(qty) || qty < 0) {
    return res.status(400).json({ error: "Quantity cannot be negative" });
  }

  if (Number.isNaN(reorder) || reorder < 0) {
    return res.status(400).json({ error: "Reorder level cannot be negative" });
  }

  try {
    const result = db
      .prepare(
        `INSERT INTO products (name, sku, category, price, quantity, reorder_level, supplier_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        name.trim(),
        sku.trim(),
        (category || "").trim(),
        productPrice,
        qty,
        reorder,
        supplier_id || null
      );

    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(result.lastInsertRowid);
    res.status(201).json(product);
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(400).json({ error: "SKU must be unique" });
    }
    throw err;
  }
});

router.put("/:id", (req, res) => {
  const existing = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: "Product not found" });
  }

  const { name, sku, category, price, quantity, reorder_level, supplier_id } = req.body;

  if (!name?.trim() || !sku?.trim()) {
    return res.status(400).json({ error: "Product name and SKU are required" });
  }

  const qty = Number(quantity ?? existing.quantity);
  const reorder = Number(reorder_level ?? existing.reorder_level);
  const productPrice = Number(price ?? existing.price);

  if (Number.isNaN(qty) || qty < 0) {
    return res.status(400).json({ error: "Quantity cannot be negative" });
  }

  if (Number.isNaN(reorder) || reorder < 0) {
    return res.status(400).json({ error: "Reorder level cannot be negative" });
  }

  try {
    db.prepare(
      `UPDATE products
       SET name = ?, sku = ?, category = ?, price = ?, quantity = ?, reorder_level = ?, supplier_id = ?
       WHERE id = ?`
    ).run(
      name.trim(),
      sku.trim(),
      (category || "").trim(),
      productPrice,
      qty,
      reorder,
      supplier_id || null,
      req.params.id
    );

    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
    res.json(product);
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res.status(400).json({ error: "SKU must be unique" });
    }
    throw err;
  }
});

router.delete("/:id", (req, res) => {
  const result = db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: "Product not found" });
  }
  res.json({ message: "Product deleted" });
});

export default router;
