import { useEffect, useState } from "react";
import { api, DashboardStats } from "../api";
import Alert from "../components/Alert";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .getDashboard()
      .then(setStats)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <Alert message={error} />;
  if (!stats) return <p className="text-slate-500">Loading dashboard...</p>;

  const cards = [
    { label: "Total Products", value: stats.totalProducts, color: "bg-blue-50 text-blue-700" },
    { label: "Total Suppliers", value: stats.totalSuppliers, color: "bg-purple-50 text-purple-700" },
    { label: "Low Stock", value: stats.lowStockCount, color: "bg-amber-50 text-amber-700" },
    { label: "Out of Stock", value: stats.outOfStockCount, color: "bg-red-50 text-red-700" },
  ];

  return (
    <div>
      <h2 className="mb-6 text-2xl font-semibold">Dashboard</h2>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className={`rounded-xl p-5 ${card.color}`}>
            <p className="text-sm font-medium opacity-80">{card.label}</p>
            <p className="mt-2 text-3xl font-bold">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="mb-4 font-semibold text-amber-700">Low Stock Products</h3>
          {stats.lowStockProducts.length === 0 ? (
            <p className="text-sm text-slate-500">No low stock items.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {stats.lowStockProducts.map((p) => (
                <li key={p.id} className="flex justify-between border-b border-slate-100 py-2">
                  <span>{p.name}</span>
                  <span className="font-medium">{p.quantity} / {p.reorder_level}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="mb-4 font-semibold text-red-700">Out of Stock</h3>
          {stats.outOfStockProducts.length === 0 ? (
            <p className="text-sm text-slate-500">All products have stock.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {stats.outOfStockProducts.map((p) => (
                <li key={p.id} className="border-b border-slate-100 py-2">
                  {p.name} <span className="text-slate-400">({p.sku})</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
