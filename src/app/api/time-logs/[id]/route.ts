// src/app/api/time-logs/[id]/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const timeLog = await prisma.timeLog.findUnique({
      where: { id: params.id },
      include: {
        project: {
          select: { name: true },
        },
      },
    });

    if (!timeLog) {
      return NextResponse.json(
        { error: "Time log not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(timeLog);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch time log" },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const data = await request.json();

    // Validate hours
    if (data.hours <= 0) {
      return NextResponse.json(
        { error: "Hours must be positive" },
        { status: 400 }
      );
    }

    const timeLog = await prisma.timeLog.update({
      where: { id: params.id },
      data: {
        ...data,
        log_date: new Date(data.log_date),
      },
    });

    return NextResponse.json(timeLog);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to update time log" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.timeLog.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Time log deleted" });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to delete time log" },
      { status: 500 }
    );
  }
}
