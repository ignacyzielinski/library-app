import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

function fmt(d: Date | null) {
  if (!d) return null;
  return d.toISOString().slice(0, 10);
}

export async function GET() {
  const loans = await prisma.loan.findMany({ include: { member: true, book: true }, orderBy: { id: "desc" } });
  const data = loans.map((l) => ({
    id: l.id,
    member: l.member,
    book: l.book,
    borrowDate: fmt(l.borrowDate),
    dueDate: fmt(l.dueDate),
    returnDate: fmt(l.returnDate),
    status: l.returnDate ? "returned" : "active",
  }));
  return NextResponse.json(data);
}
