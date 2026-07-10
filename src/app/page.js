'use client';
import { useState } from 'react';

/**
 * Home page: lets the user pick a file, then explicitly click
 * "Process File" to upload and analyze it. Metadata result is
 * displayed once the API responds.
 */
export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState(null);
  const [metadata, setMetadata] = useState(null);
  const [loading, setLoading] = useState(false);

  /** Stores the chosen file but does NOT upload it yet. */
  function handleFileChange(e) {
    setFile(e.target.files[0] || null);
    setMetadata(null);
    setStatus(null);
  }

  /** Triggered only when the user clicks "Process File". Uploads and analyzes the staged file. */
  async function handleProcess() {
    if (!file) return;
    setLoading(true);
    setStatus('Uploading & processing...');

    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    const data = await res.json();

    setLoading(false);
    if (res.ok) {
      setStatus(`Processed as "${data.category}"`);
      setMetadata(data.result);
    } else {
      setStatus(`Error: ${data.error}`);
    }
  }

  return (
    <main className="max-w-lg mx-auto p-8">
      <h1 className="text-2xl font-bold mb-6">Document & Image Insight Dashboard</h1>

      <input type="file" onChange={handleFileChange} className="block mb-4" />

      
        <button
          onClick={handleProcess}
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {loading ? 'Processing...' : 'Process File'}
        </button>
      

      {status && <p className="mt-4 font-medium">{status}</p>}

      {metadata && (
        <div className="mt-4 border rounded p-4 bg-gray-50">
          <h2 className="font-semibold mb-2">File Metadata</h2>
          <ul className="text-sm space-y-1">
            {Object.entries(metadata).map(([key, value]) => (
              <li key={key}>
                <span className="font-mono text-gray-600">{key}:</span> {String(value)}
              </li>
            ))}
          </ul>
        </div>
      )}

      <a href="/dashboard" className="block mt-8 text-blue-600 underline">
        View Dashboard →
      </a>
    </main>
  );
}