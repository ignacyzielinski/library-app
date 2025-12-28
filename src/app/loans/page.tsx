"use client";

import { useEffect, useState } from "react";

type Loan = { id: number; member: { id: number; name: string }; book: { id: number; title: string }; borrowDate: string | null; dueDate: string | null; returnDate: string | null; status: string };

export default function LoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setError(null);
    try {
      const res = await fetch("/api/loans");
      const data = await res.json();
      setLoans(data);
    } catch (e) {
      setError("Failed to load loans");
    }
  }

  useEffect(() => { load(); }, []);

  async function doReturn(loanId: number) {
    const res = await fetch("/api/loans/return", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ loan_id: loanId }) });
    if (res.ok) {
      load();
    } else {
      const err = await res.json();
      alert(err?.error || "Failed to return");
    }
  }

  const active = loans.filter(l => l.status === "active");
  const returned = loans.filter(l => l.status === "returned");

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Loans</h1>
      {error && <div className="text-red-600">{error}</div>}
      <section className="mb-6">
        <h2 className="font-medium">Active</h2>
        <ul className="space-y-2">
          {active.map(l => (
            <li key={l.id} className="p-2 border rounded flex justify-between items-center">
              <div>
                <div><strong>{l.book.title}</strong> — {l.member.name}</div>
                <div className="text-sm text-gray-600">Due: {l.dueDate}</div>
              </div>
              <button className="bg-red-600 text-white px-3 py-1 rounded" onClick={() => doReturn(l.id)}>Return</button>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="font-medium">Returned</h2>
        <ul className="space-y-2">
          {returned.map(l => (
            <li key={l.id} className="p-2 border rounded">
              <div><strong>{l.book.title}</strong> — {l.member.name}</div>
              <div className="text-sm text-gray-600">Returned: {l.returnDate}</div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
