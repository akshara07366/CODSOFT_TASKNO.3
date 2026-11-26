
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

// GET: Fetch applications for the logged-in candidate
export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please log in first." },
        { status: 401 }
      );
    }

    if (user.role !== "CANDIDATE") {
      return NextResponse.json(
        { error: "Only candidates can view their applications." },
        { status: 403 }
      );
    }

    const applications = await prisma.application.findMany({
      where: {
        candidateId: user.id,
      },
      include: {
        job: true,
      },
      orderBy: {
        appliedAt: "desc",
      },
    });

    return NextResponse.json(applications);
  } catch (error) {
    console.error("Applications fetch error:", error);

    return NextResponse.json(
      { error: "Failed to fetch applications." },
      { status: 500 }
    );
  }
}

// POST: Apply for a job
export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please log in first." },
        { status: 401 }
      );
    }

    if (user.role !== "CANDIDATE") {
      return NextResponse.json(
        { error: "Only candidates can apply for jobs." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const jobId = body.jobId;

    if (typeof jobId !== "string" || !jobId.trim()) {
      return NextResponse.json(
        { error: "Valid Job ID is required." },
        { status: 400 }
      );
    }

    const job = await prisma.job.findUnique({
      where: {
        id: jobId,
      },
    });

    if (!job) {
      return NextResponse.json(
        { error: "Job not found." },
        { status: 404 }
      );
    }

    const application = await prisma.application.create({
      data: {
        candidateId: user.id,
        jobId,
      },
      include: {
        job: true,
      },
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    console.error("Application creation error:", error);

    const prismaError = error as { code?: string };

    if (prismaError.code === "P2002") {
      return NextResponse.json(
        { error: "You have already applied for this job." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Unable to create application." },
      { status: 500 }
    );
  }
}
