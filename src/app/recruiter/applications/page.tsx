
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const instant = false;

async function updateApplicationStatus(formData: FormData) {
  "use server";

  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "RECRUITER") redirect("/candidate");

  const applicationId = String(formData.get("applicationId") || "");
  const status = String(formData.get("status") || "");

  const allowedStatuses = ["PENDING", "SHORTLISTED", "REJECTED"];

  if (!allowedStatuses.includes(status)) {
    redirect("/recruiter/applications");
  }

  const application = await prisma.application.findFirst({
    where: {
      id: applicationId,
      job: {
        recruiterId: user.id,
      },
    },
  });

  if (!application) {
    redirect("/recruiter/applications");
  }

  await prisma.application.update({
    where: {
      id: applicationId,
    },
    data: {
      status,
    },
  });

  revalidatePath("/recruiter/applications");
  revalidatePath("/recruiter");
}

export default async function RecruiterApplicationsPage() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "RECRUITER") redirect("/candidate");

  const applications = await prisma.application.findMany({
    where: {
      job: {
        recruiterId: user.id,
      },
    },
    include: {
      candidate: true,
      job: true,
    },
    orderBy: {
      appliedAt: "desc",
    },
  });

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Applications Received
            </h1>

            <p className="mt-2 text-gray-600">
              Review and manage candidates who applied for your jobs.
            </p>
          </div>

          <Link
            href="/recruiter"
            className="rounded-xl border border-gray-300 bg-white px-5 py-3 font-medium text-gray-700 hover:bg-gray-100"
          >
            Back to Dashboard
          </Link>
        </div>

        <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Total Applications
          </p>

          <h2 className="mt-2 text-3xl font-bold text-blue-600">
            {applications.length}
          </h2>
        </div>

        {applications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
            <div className="mb-4 text-5xl">📄</div>

            <h2 className="text-xl font-semibold text-gray-800">
              No Applications Yet
            </h2>

            <p className="mt-2 text-gray-500">
              Applications from candidates will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {applications.map((application) => (
              <div
                key={application.id}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">

                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {application.candidate.name}
                    </h2>

                    <p className="mt-1 text-gray-600">
                      {application.candidate.email}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-4 py-2 text-sm font-semibold ${
                      application.status === "SHORTLISTED"
                        ? "bg-green-100 text-green-700"
                        : application.status === "REJECTED"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {application.status}
                  </span>
                </div>

                <div className="mt-5 space-y-2 text-sm text-gray-600">
                  <p>
                    <strong>Applied For:</strong>{" "}
                    {application.job.title}
                  </p>

                  <p>
                    <strong>Company:</strong>{" "}
                    {application.job.company}
                  </p>

                  <p>
                    <strong>Applied On:</strong>{" "}
                    {new Date(application.appliedAt).toLocaleDateString("en-IN")}
                  </p>

<div className="pt-2">
  <strong>Resume:</strong>{" "}

  {application.candidate.resumeUrl ? (
    <a
      href={application.candidate.resumeUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="ml-2 inline-flex rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
    >
      View Resume
    </a>
  ) : (
    <span className="ml-2 text-gray-400">
      Resume not uploaded
    </span>
  )}
</div>

                </div>

                <form
                  action={updateApplicationStatus}
                  className="mt-6 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-5"
                >
                  <input
                    type="hidden"
                    name="applicationId"
                    value={application.id}
                  />

                  <select
                    name="status"
                    defaultValue={application.status}
                    className="rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm"
                  >
                    <option value="PENDING">Pending</option>
                    <option value="SHORTLISTED">Shortlisted</option>
                    <option value="REJECTED">Rejected</option>
                  </select>

                  <button
                    type="submit"
                    className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
                  >
                    Update Status
                  </button>
                </form>
              </div>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}
