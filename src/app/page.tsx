"use client";

import { useEffect, useState } from "react";

type Book = { id: number; title: string; author: string; copies: number; activeLoans: number; available: number };

export default function Home() {
  const [books, setBooks] = useState<Book[]>([]);
  const [members, setMembers] = useState<{ id: number; name: string }[]>([]);
  const [memberId, setMemberId] = useState<number | "">("");
  const [bookId, setBookId] = useState<number | "">("");
  const [days, setDays] = useState(14);
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    const [bRes, mRes] = await Promise.all([fetch("/api/books"), fetch("/api/members")]);
    const books = await bRes.json();
    const members = await mRes.json();
    setBooks(books);
    setMembers(members);
  }

  useEffect(() => { load(); }, []);

  async function borrow(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!memberId || !bookId) { setMsg("Choose member and book"); return; }
    const res = await fetch("/api/loans/borrow", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ member_id: memberId, book_id: bookId, days }) });
    if (res.status === 201) {
      const data = await res.json();
      setMsg(`Borrowed, due ${data.dueDate}`);
      load();
      return;
    }
    if (res.status === 409) {
      const err = await res.json();
      setMsg(err?.error || "No copies available");
      return;
    }
    setMsg("Failed to borrow");
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Books</h1>
      <ul className="grid gap-3 grid-cols-1 sm:grid-cols-2 mb-6">
        {books.map(b => (
          <li key={b.id} className="p-3 border rounded">
            <div className="font-medium">{b.title}</div>
            <div className="text-sm text-gray-600">{b.author}</div>
            <div className="text-sm mt-2">Copies: {b.copies} — Active loans: {b.activeLoans} — Available: {b.available}</div>
          </li>
        ))}
      </ul>

      <form className="flex gap-2 items-center" onSubmit={borrow}>
        <select className="border p-2" value={memberId} onChange={(e) => setMemberId(Number(e.target.value) || "")}>
          <option value="">Select member</option>
          {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
        </select>
        <select className="border p-2" value={bookId} onChange={(e) => setBookId(Number(e.target.value) || "") }>
          <option value="">Select book</option>
          {books.map(b => <option key={b.id} value={b.id}>{b.title} ({b.available} available)</option>)}
        </select>
        <input className="border p-2 w-20" type="number" value={days} onChange={(e) => setDays(Number(e.target.value))} />
        <button className="bg-blue-600 text-white px-3 py-1 rounded" type="submit">Borrow</button>
      </form>
      {msg && <div className="mt-3 text-sm">{msg}</div>}
    </div>
  );
}
