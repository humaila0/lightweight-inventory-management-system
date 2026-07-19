import { FormEvent, useEffect, useState } from "react";
import { api, Product, Supplier } from "../api";
import Alert from "../components/Alert";

const emptyForm = {
  name: "",
  sku: "",
  category: "",
  price: "",
  quantity: "0",
  reorder_level: "5",
  supplier_id: "",
};

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = async () => {
    const [productList, supplierList] = await Promise.all([
      api.getProducts(search),
      api.getSuppliers(),
    ]);
    setProducts(productList);
    setSuppliers(supplierList);
  };

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, [search]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const body = {
      name: form.name,
      sku: form.sku,
      category: form.category,
      price: Number(form.price),
      quantity: Number(form.quantity),
      reorder_level: Number(form.reorder_level),
      supplier_id: form.supplier_id ? Number(form.supplier_id) : null,
    };

    try {
      if (editId) {
        await api.updateProduct(editId, body);
        setSuccess("Product updated.");
      } else {
        await api.createProduct(body);
        setSuccess("Product added.");
      }
      setForm(emptyForm);
      setEditId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product");
    }
  };

  const startEdit = (product: Product) => {
    setEditId(product.id);
    setForm({
      name: product.name,
      sku: product.sku,
      category: product.category,
      price: String(product.price),
      quantity: String(product.quantity),
      reorder_level: String(product.reorder_level),
      supplier_id: product.supplier_id ? String(product.supplier_id) : "",
    });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this product?")) return;
    setError("");
    try {
      await api.deleteProduct(id);
      setSuccess("Product deleted.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  return (
    <div>
      <h2 className="mb-6 text-2xl font-semibold">Products</h2>
      <Alert message={error} />
      <Alert message={success} type="success" />

      <div className="mb-6 grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="mb-4 font-semibold">{editId ? "Edit Product" : "Add Product"}</h3>
          <div className="grid gap-3">
            <input className="input" placeholder="Product Name *" required value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="input" placeholder="SKU *" required value={form.sku}
              onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            <input className="input" placeholder="Category" value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              <input className="input" type="number" min="0" step="0.01" placeholder="Price" value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })} />
              <input className="input" type="number" min="0" placeholder="Quantity" value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
            </div>
            <input className="input" type="number" min="0" placeholder="Reorder Level" value={form.reorder_level}
              onChange={(e) => setForm({ ...form, reorder_level: e.target.value })} />
            <select className="input" value={form.supplier_id}
              onChange={(e) => setForm({ ...form, supplier_id: e.target.value })}>
              <option value="">No supplier</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div className="mt-4 flex gap-2">
            <button type="submit" className="btn-primary">{editId ? "Update" : "Save"}</button>
            {editId && (
              <button type="button" className="btn-secondary"
                onClick={() => { setEditId(null); setForm(emptyForm); }}>
                Cancel
              </button>
            )}
          </div>
        </form>

        <div>
          <input
            className="input mb-4"
            placeholder="Search by name, SKU, or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">SKU</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">{p.name}</td>
                    <td className="px-4 py-3">{p.sku}</td>
                    <td className="px-4 py-3">{p.quantity}</td>
                    <td className="px-4 py-3">
                      <button className="text-blue-600 hover:underline" onClick={() => startEdit(p)}>Edit</button>
                      {" | "}
                      <button className="text-red-600 hover:underline" onClick={() => handleDelete(p.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr><td colSpan={4} className="px-4 py-6 text-center text-slate-500">No products found.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
