"use client";

import { useEffect, useState } from "react";

type Member = { id: number; name: string; email: string };

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/members")
      .then((r) => r.json())
      .then(setMembers)
      .catch(() => setError("Failed to load members"));
  }, []);

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await fetch("/api/members", { method: "POST", body: JSON.stringify({ name, email }), headers: { "Content-Type": "application/json" } });
    if (res.status === 201) {
      const m = await res.json();
      setMembers((s) => [...s, m]);
      setName("");
      setEmail("");
      return;
    }
    if (res.status === 409) {
      setError("Email already exists");
      return;
    }
    setError("Failed to create member");
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Members</h1>
      <form className="flex gap-2 mb-4" onSubmit={addMember}>
        <input className="border p-2" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input className="border p-2" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="bg-blue-600 text-white px-4 rounded" type="submit">Add</button>
      </form>
      {error && <div className="text-red-600 mb-4">{error}</div>}
      <ul className="space-y-2">
        {members.map((m) => (
          <li key={m.id} className="p-2 border rounded">{m.name} — {m.email}</li>
        ))}
      </ul>
    </div>
  );
}
