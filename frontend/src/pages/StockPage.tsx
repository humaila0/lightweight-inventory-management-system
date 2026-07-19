import { useEffect, useState } from "react";
import { api, Product, StockMovement } from "../api";
import Alert from "../components/Alert";

export default function StockPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [history, setHistory] = useState<StockMovement[]>([]);
  const [productId, setProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [notes, setNotes] = useState("");
  const [filterProductId, setFilterProductId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = async () => {
    const [productList, historyList] = await Promise.all([
      api.getCurrentStock(),
      api.getStockHistory(filterProductId ? Number(filterProductId) : undefined),
    ]);
    setProducts(productList);
    setHistory(historyList);
  };

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [filterProductId]);

  const handleStock = async (type: "in" | "out") => {
    setError("");
    setSuccess("");

    if (!productId) {
      setError("Please select a product.");
      return;
    }

    try {
      const body = {
        product_id: Number(productId),
        quantity: Number(quantity),
        notes,
      };

      if (type === "in") {
        await api.stockIn(body);
        setSuccess("Stock added successfully.");
      } else {
        await api.stockOut(body);
        setSuccess("Stock removed successfully.");
      }

      setQuantity("1");
      setNotes("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Stock update failed");
    }
  };

  return (
    <div>
      <h2 className="mb-6 text-2xl font-semibold">Stock Management</h2>
      <Alert message={error} />
      <Alert message={success} type="success" />

      <div className="mb-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="mb-4 font-semibold">Stock In / Out</h3>
          <div className="grid gap-3">
            <select className="input" value={productId} onChange={(e) => setProductId(e.target.value)}>
              <option value="">Select product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku}) — Qty: {p.quantity}
                </option>
              ))}
            </select>
            <input className="input" type="number" min="1" value={quantity}
              onChange={(e) => setQuantity(e.target.value)} placeholder="Quantity" />
            <input className="input" value={notes} onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes (optional)" />
          </div>
          <div className="mt-4 flex gap-2">
            <button className="btn-primary" onClick={() => handleStock("in")}>Stock In</button>
            <button className="btn-secondary" onClick={() => handleStock("out")}>Stock Out</button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="mb-4 font-semibold">Current Stock</h3>
          <ul className="max-h-64 space-y-2 overflow-y-auto text-sm">
            {products.map((p) => (
              <li key={p.id} className="flex justify-between border-b border-slate-100 py-2">
                <span>{p.name}</span>
                <span className="font-medium">{p.quantity}</span>
              </li>
            ))}
            {products.length === 0 && <li className="text-slate-500">No products yet.</li>}
          </ul>
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-semibold">Stock History</h3>
          <select className="input w-48" value={filterProductId}
            onChange={(e) => setFilterProductId(e.target.value)}>
            <option value="">All products</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Notes</th>
            </tr>
          </thead>
          <tbody>
            {history.map((h) => (
              <tr key={h.id} className="border-t border-slate-100">
                <td className="px-4 py-3">{new Date(h.created_at).toLocaleString()}</td>
                <td className="px-4 py-3">{h.product_name}</td>
                <td className="px-4 py-3">
                  <span className={h.type === "IN" ? "text-green-600" : "text-red-600"}>{h.type}</span>
                </td>
                <td className="px-4 py-3">{h.quantity}</td>
                <td className="px-4 py-3">{h.notes || "-"}</td>
              </tr>
            ))}
            {history.length === 0 && (
              <tr><td colSpan={5} className="px-4 py-6 text-center text-slate-500">No stock movements yet.</td></tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
