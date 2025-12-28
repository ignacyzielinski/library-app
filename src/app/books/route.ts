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

  return NextResponse.json(books);
}

// POST /api/books
export async function POST(req: Request) {
  const body = await req.json();
  const book = await prisma.book.create({ data: body });
  return NextResponse.json(book, { status: 201 });
}