export default function Alert({ message, type = "error" }: { message: string; type?: "error" | "success" }) {
  if (!message) return null;

  return (
    <div
      className={`mb-4 rounded-lg px-4 py-3 text-sm ${
        type === "error" ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"
      }`}
    >
      {message}
    </div>
  );
}
