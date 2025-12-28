import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// GET /api/books?author=Kowalski&page=1&pageSize=20
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const author = searchParams.get("author");
  const page = parseInt(searchParams.get("page") || "1");
  const pageSize = parseInt(searchParams.get("pageSize") || "20");

  const books = await prisma.book.findMany({
    where: author ? { author: { contains: author } } : {},
    skip: (page - 1) * pageSize,
    take: pageSize,
    include: { _count: { select: { loans: { where: { returnDate: null } } } } }
  });

  const data = books.map(b => ({ id: b.id, title: b.title, author: b.author, copies: b.copies, activeLoans: b._count.loans, available: b.copies - b._count.loans }))
  return NextResponse.json(data);
}

// POST /api/books
export async function POST(req: Request) {
  const body = await req.json();
  const { title, author, copies } = body as { title?: string; author?: string; copies?: number };
  if (!title || !author || !Number.isInteger(copies)) return NextResponse.json({ error: "title, author and copies required" }, { status: 400 });
  const book = await prisma.book.create({ data: { title, author, copies } });
  return NextResponse.json(book, { status: 201 });
}
