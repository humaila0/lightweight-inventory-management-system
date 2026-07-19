import { Router } from "express";
import db from "../db.js";

const router = Router();

router.get("/stats", (_req, res) => {
  const totalProducts = db.prepare("SELECT COUNT(*) AS count FROM products").get().count;
  const totalSuppliers = db.prepare("SELECT COUNT(*) AS count FROM suppliers").get().count;

  const lowStockProducts = db
    .prepare(
      `SELECT id, name, sku, quantity, reorder_level
       FROM products
       WHERE quantity > 0 AND quantity <= reorder_level
       ORDER BY quantity ASC`
    )
    .all();

  const outOfStockProducts = db
    .prepare(
      `SELECT id, name, sku, quantity, reorder_level
       FROM products
       WHERE quantity = 0
       ORDER BY name`
    )
    .all();

  res.json({
    totalProducts,
    totalSuppliers,
    lowStockCount: lowStockProducts.length,
    outOfStockCount: outOfStockProducts.length,
    lowStockProducts,
    outOfStockProducts,
  });
});

export default router;
