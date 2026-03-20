export default function StockHistoryTable({ history }) {
  if (!history || history.length === 0) return <p>No stock movements yet.</p>;

  return (
    <table className="w-full border-collapse border">
      <thead>
        <tr className="bg-gray-100">
          <th className="border px-2 py-1">Date</th>
          <th className="border px-2 py-1">Type</th>
          <th className="border px-2 py-1">Quantity</th>
          <th className="border px-2 py-1">Note</th>
        </tr>
      </thead>
      <tbody>
        {history.map(h => (
          <tr key={h.id}>
            <td className="border px-2 py-1">{new Date(h.created_at).toLocaleString()}</td>
            <td className="border px-2 py-1 capitalize">{h.movement_type}</td>
            <td className="border px-2 py-1">{h.quantity}</td>
            <td className="border px-2 py-1">{h.note}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}