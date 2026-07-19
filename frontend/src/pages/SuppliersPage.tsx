import { FormEvent, useEffect, useState } from "react";
import { api, Supplier } from "../api";
import Alert from "../components/Alert";

const emptyForm = {
  name: "",
  contact_person: "",
  email: "",
  phone: "",
};

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = async () => {
    setSuppliers(await api.getSuppliers());
  };

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      if (editId) {
        await api.updateSupplier(editId, form);
        setSuccess("Supplier updated.");
      } else {
        await api.createSupplier(form);
        setSuccess("Supplier added.");
      }
      setForm(emptyForm);
      setEditId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save supplier");
    }
  };

  const startEdit = (supplier: Supplier) => {
    setEditId(supplier.id);
    setForm({
      name: supplier.name,
      contact_person: supplier.contact_person,
      email: supplier.email,
      phone: supplier.phone,
    });
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this supplier?")) return;
    setError("");
    try {
      await api.deleteSupplier(id);
      setSuccess("Supplier deleted.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete");
    }
  };

  return (
    <div>
      <h2 className="mb-6 text-2xl font-semibold">Suppliers</h2>
      <Alert message={error} />
      <Alert message={success} type="success" />

      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="mb-4 font-semibold">{editId ? "Edit Supplier" : "Add Supplier"}</h3>
          <div className="grid gap-3">
            <input className="input" placeholder="Supplier Name *" required value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="input" placeholder="Contact Person" value={form.contact_person}
              onChange={(e) => setForm({ ...form, contact_person: e.target.value })} />
            <input className="input" type="email" placeholder="Email" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input className="input" placeholder="Phone" value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })} />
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

        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {suppliers.map((s) => (
                <tr key={s.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">{s.name}</td>
                  <td className="px-4 py-3">{s.contact_person || s.email || "-"}</td>
                  <td className="px-4 py-3">
                    <button className="text-blue-600 hover:underline" onClick={() => startEdit(s)}>Edit</button>
                    {" | "}
                    <button className="text-red-600 hover:underline" onClick={() => handleDelete(s.id)}>Delete</button>
                  </td>
                </tr>
              ))}
              {suppliers.length === 0 && (
                <tr><td colSpan={3} className="px-4 py-6 text-center text-slate-500">No suppliers yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
