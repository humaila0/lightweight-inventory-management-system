import cors from "cors";
import express from "express";
import productsRouter from "./routes/products.js";
import suppliersRouter from "./routes/suppliers.js";
import stockRouter from "./routes/stock.js";
import dashboardRouter from "./routes/dashboard.js";

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/products", productsRouter);
app.use("/api/suppliers", suppliersRouter);
app.use("/api/stock", stockRouter);
app.use("/api/dashboard", dashboardRouter);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Inventory API running at http://localhost:${PORT}`);
});
