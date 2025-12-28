import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

function fmt(d: Date) {
  return d.toISOString().slice(0, 10);
}

export async function POST(req: Request) {
  const body = await req.json();
  const loanId = Number(body?.loan_id);
  if (!loanId) return NextResponse.json({ error: "loan_id required" }, { status: 400 });

  const loan = await prisma.loan.findUnique({ where: { id: loanId } });
  if (!loan) return NextResponse.json({ error: "loan not found" }, { status: 404 });
  if (loan.returnDate) return NextResponse.json({ error: "already returned" }, { status: 409 });

  const updated = await prisma.loan.update({ where: { id: loanId }, data: { returnDate: new Date() } });
  return NextResponse.json({ id: updated.id, returnDate: fmt(updated.returnDate) }, { status: 200 });
}
