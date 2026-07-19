import { Router } from "express";
import db from "../db.js";

const router = Router();

router.get("/current", (_req, res) => {
  const rows = db
    .prepare(
      `SELECT id, name, sku, category, quantity, reorder_level
       FROM products
       ORDER BY name`
    )
    .all();
  res.json(rows);
});

router.get("/history", (req, res) => {
  const productId = req.query.product_id;

  let rows;
  if (productId) {
    rows = db
      .prepare(
        `SELECT sm.*, p.name AS product_name, p.sku
         FROM stock_movements sm
         JOIN products p ON p.id = sm.product_id
         WHERE sm.product_id = ?
         ORDER BY sm.created_at DESC`
      )
      .all(productId);
  } else {
    rows = db
      .prepare(
        `SELECT sm.*, p.name AS product_name, p.sku
         FROM stock_movements sm
         JOIN products p ON p.id = sm.product_id
         ORDER BY sm.created_at DESC`
      )
      .all();
  }

  res.json(rows);
});

router.post("/in", (req, res) => {
  const { product_id, quantity, notes } = req.body;
  const qty = Number(quantity);

  if (!product_id) {
    return res.status(400).json({ error: "Product is required" });
  }

  if (Number.isNaN(qty) || qty <= 0) {
    return res.status(400).json({ error: "Quantity must be greater than zero" });
  }

  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(product_id);
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }

  const addStock = db.transaction(() => {
    db.prepare("UPDATE products SET quantity = quantity + ? WHERE id = ?").run(qty, product_id);
    db.prepare(
      `INSERT INTO stock_movements (product_id, type, quantity, notes) VALUES (?, 'IN', ?, ?)`
    ).run(product_id, qty, (notes || "").trim());
  });

  addStock();

  const updated = db.prepare("SELECT * FROM products WHERE id = ?").get(product_id);
  res.json(updated);
});

router.post("/out", (req, res) => {
  const { product_id, quantity, notes } = req.body;
  const qty = Number(quantity);

  if (!product_id) {
    return res.status(400).json({ error: "Product is required" });
  }

  if (Number.isNaN(qty) || qty <= 0) {
    return res.status(400).json({ error: "Quantity must be greater than zero" });
  }

  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(product_id);
  if (!product) {
    return res.status(404).json({ error: "Product not found" });
  }

  if (product.quantity - qty < 0) {
    return res.status(400).json({ error: "Cannot remove stock: quantity would go below zero" });
  }

  const removeStock = db.transaction(() => {
    db.prepare("UPDATE products SET quantity = quantity - ? WHERE id = ?").run(qty, product_id);
    db.prepare(
      `INSERT INTO stock_movements (product_id, type, quantity, notes) VALUES (?, 'OUT', ?, ?)`
    ).run(product_id, qty, (notes || "").trim());
  });

  removeStock();

  const updated = db.prepare("SELECT * FROM products WHERE id = ?").get(product_id);
  res.json(updated);
});

export default router;
