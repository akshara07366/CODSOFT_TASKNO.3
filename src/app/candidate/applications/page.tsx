
export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";

export default async function ApplicationsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "CANDIDATE") {
    redirect("/recruiter");
  }

  // Fetch applications belonging to the logged-in candidate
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

  return (
    <main className="min-h-screen bg-gray-100 px-6 py-12">
      <div className="mx-auto max-w-5xl">

        <Link
          href="/candidate"
          className="text-blue-600 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-800">
          My Applications
        </h1>

        <p className="mt-2 text-gray-600">
          Track the status of jobs you have applied for.
        </p>

        <div className="mt-6 rounded-xl bg-white p-5 shadow-sm">
          <p className="text-gray-500">Total Applications</p>
          <h2 className="mt-2 text-3xl font-bold text-blue-600">
            {applications.length}
          </h2>
        </div>

        <div className="mt-8 space-y-5">
          {applications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
              <p className="text-4xl">📄</p>

              <h2 className="mt-4 text-xl font-semibold text-gray-800">
                No Applications Yet
              </h2>

              <p className="mt-2 text-gray-500">
                You haven't applied for any jobs yet. Explore available
                opportunities and start applying.
              </p>

              <Link
                href="/jobs"
                className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Find Jobs
              </Link>
            </div>
          ) : (
            applications.map((application) => {
              const displayStatus =
                application.status === "PENDING"
                  ? "Under Review"
                  : application.status === "SHORTLISTED"
                  ? "Shortlisted"
                  : application.status === "REJECTED"
                  ? "Rejected"
                  : application.status;

              return (
                <div
                  key={application.id}
                  className="rounded-2xl bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row">
                    <div>
                      <h2 className="text-xl font-bold text-gray-800">
                        {application.job.title}
                      </h2>

                      <p className="mt-1 text-gray-600">
                        {application.job.company}
                      </p>

                      <p className="mt-2 text-sm text-gray-500">
                        📍 {application.job.location}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        Applied on:{" "}
                        {new Date(application.appliedAt).toLocaleDateString(
                          "en-IN"
                        )}
                      </p>
                    </div>

                    <div>
                      <span
                        className={`inline-block rounded-full px-4 py-2 text-sm font-semibold ${
                          application.status === "SHORTLISTED"
                            ? "bg-green-100 text-green-700"
                            : application.status === "REJECTED"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {displayStatus}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </main>
  );
}
