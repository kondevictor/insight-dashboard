'use client';
import { useEffect, useState } from 'react';

/** Dashboard page: fetches /api/analytics and renders cards + tables. */
export default function DashboardPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetch('/api/analytics').then((r) => r.json()).then(setStats);
  }, []);

  if (!stats) return <p className="p-8">Loading...</p>;

  return (
    <main className="max-w-2xl mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Analytics Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="border rounded p-4">
          <p className="text-sm text-gray-500">Total Uploads</p>
          <p className="text-3xl font-bold">{stats.total}</p>
        </div>
        <div className="border rounded p-4">
          <p className="text-sm text-gray-500">Avg Size (bytes)</p>
          <p className="text-3xl font-bold">{Math.round(stats.averages.avgSizeBytes || 0)}</p>
        </div>
      </div>

      <h2 className="text-xl font-semibold mb-2">Uploads by Type</h2>
      <table className="w-full border mb-8 text-left">
        <thead>
          <tr><th className="border p-2">Type</th><th className="border p-2">Count</th></tr>
        </thead>
        <tbody>
          {stats.byType.map((t) => (
            <tr key={t.file_category}>
              <td className="border p-2">{t.file_category}</td>
              <td className="border p-2">{t.count}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2 className="text-xl font-semibold mb-2">Recent Uploads</h2>
      <ul className="space-y-2">
        {stats.recent.map((r) => (
          <li key={r.id} className="border rounded p-2 flex justify-between">
            <span>{r.original_name} ({r.file_category})</span>
            <span className="text-gray-500">{r.size_bytes} bytes</span>
          </li>
        ))}
      </ul>
    </main>
  );
}