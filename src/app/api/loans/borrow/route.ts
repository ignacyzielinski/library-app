import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

function fmt(d: Date) {
  return d.toISOString().slice(0, 10);
}

export async function POST(req: Request) {
  const body = await req.json();
  const memberId = Number(body?.member_id);
  const bookId = Number(body?.book_id);
  const days = Number(body?.days ?? 14);
  if (!memberId || !bookId || days <= 0) return NextResponse.json({ error: "member_id, book_id and days required" }, { status: 400 });

  // check member and book exist
  const [member, book] = await Promise.all([
    prisma.member.findUnique({ where: { id: memberId } }),
    prisma.book.findUnique({ where: { id: bookId } }),
  ]);
  if (!member || !book) return NextResponse.json({ error: "member or book not found" }, { status: 404 });

  // count active loans
  const activeLoans = await prisma.loan.count({ where: { bookId: bookId, returnDate: null } });
  if (activeLoans >= book.copies) return NextResponse.json({ error: "no copies available" }, { status: 409 });

  const now = new Date();
  const due = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  const loan = await prisma.loan.create({ data: { memberId, bookId, borrowDate: now, dueDate: due } });
  return NextResponse.json({ id: loan.id, borrowDate: fmt(loan.borrowDate), dueDate: fmt(loan.dueDate) }, { status: 201 });
}
