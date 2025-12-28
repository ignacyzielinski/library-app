import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

function fmt(d: Date | null) {
  if (!d) return null;
  return d.toISOString().slice(0, 10);
}

export async function GET() {
  const now = new Date();
  const loans = await prisma.loan.findMany({ where: { returnDate: null, dueDate: { lt: now } }, include: { member: true, book: true } });
  const data = loans.map((l) => ({ id: l.id, member: l.member, book: l.book, borrowDate: fmt(l.borrowDate), dueDate: fmt(l.dueDate) }));
  return NextResponse.json(data);
}
