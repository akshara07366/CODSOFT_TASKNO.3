
import { NextResponse } from "next/server";
import cloudinary from "@/lib/cloudinary";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    // Verify logged-in user
    const user = await getCurrentUser();

    if (!user || user.role !== "CANDIDATE") {
      return NextResponse.json(
        { error: "Unauthorized. Please log in as a candidate." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("resume");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Resume file is required." },
        { status: 400 }
      );
    }

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      return NextResponse.json(
        { error: "Only PDF files are allowed." },
        { status: 400 }
      );
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: "File size must be below 5 MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const result = await new Promise<any>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "careerhub/resumes",
          resource_type: "raw",
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      stream.end(buffer);
    });

    // Save Cloudinary URL in candidate's database record
    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        resumeUrl: result.secure_url,
      },
    });

    return NextResponse.json({
      message: "Resume uploaded and saved successfully!",
      url: result.secure_url,
      publicId: result.public_id,
    });

  } catch (error) {
    console.error("Resume upload error:", error);

    return NextResponse.json(
      { error: "Resume upload failed." },
      { status: 500 }
    );
  }
}
