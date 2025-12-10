// src/app/api/time-logs/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get("user_id");
    const date = searchParams.get("date");
    const excludeId = searchParams.get("exclude");

    const where: any = {};

    if (userId) where.user_id = userId;
    if (date) where.log_date = new Date(date);
    if (excludeId) where.NOT = { id: excludeId };

    const timeLogs = await prisma.timeLog.findMany({
      where,
      include: {
        project: {
          select: { name: true },
        },
      },
      orderBy: { log_date: "desc" },
    });

    return NextResponse.json(timeLogs);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch time logs" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();

    // Validate hours
    if (data.hours <= 0) {
      return NextResponse.json(
        { error: "Hours must be positive" },
        { status: 400 }
      );
    }

    const timeLog = await prisma.timeLog.create({
      data: {
        ...data,
        log_date: new Date(data.log_date),
      },
    });

    return NextResponse.json(timeLog, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to create time log" },
      { status: 500 }
    );
  }
}
