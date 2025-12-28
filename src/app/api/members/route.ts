import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const members = await prisma.member.findMany({ orderBy: { id: "asc" } });
  return NextResponse.json(members);
}

export async function POST(req: Request) {
  const body = await req.json();
  const { name, email } = body as { name?: string; email?: string };
  if (!name || !email) return NextResponse.json({ error: "name and email required" }, { status: 400 });
  try {
    const member = await prisma.member.create({ data: { name, email } });
    return NextResponse.json(member, { status: 201 });
  } catch (err: any) {
    // Unique constraint on email
    if (err?.code === "P2002") {
      return NextResponse.json({ error: "Email already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
