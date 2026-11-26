import { revalidatePath } from "next/cache";
import Link from "next/link";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import DeleteJobForm from "./DeleteJobForm";
export const instant = false;


async function deleteJob(formData: FormData) {
  "use server";

  const user = await getCurrentUser();

  if (!user) redirect("/login");

  if (user.role !== "RECRUITER") {
    redirect("/candidate");
  }

  const jobId = String(formData.get("jobId") || "");

  const job = await prisma.job.findFirst({
    where: {
      id: jobId,
      recruiterId: user.id,
    },
  });

  if (!job) redirect("/recruiter/jobs");

  await prisma.job.delete({
    where: {
      id: jobId,
    },
  });

  revalidatePath("/recruiter/jobs");
  revalidatePath("/jobs");

  redirect("/recruiter/jobs");
}


export default async function RecruiterJobsPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "RECRUITER") {
    redirect("/candidate");
  }

  const jobs = await prisma.job.findMany({
    where: {
      recruiterId: user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <main className="min-h-screen bg-gray-50 p-6 md:p-10">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
  <div>
    <h1 className="text-3xl font-bold text-gray-900">
      Manage Jobs
    </h1>
    <p className="mt-2 text-gray-600">
      View and manage your job postings.
    </p>
  </div>

  <div className="flex flex-wrap gap-3">
    <Link
      href="/recruiter/jobs/new"
      className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
    >
      + Post New Job
    </Link>

    <Link
      href="/recruiter"
      className="rounded-xl border border-gray-300 bg-white px-5 py-3 font-medium text-gray-700 hover:bg-gray-100"
    >
      Back to Dashboard
    </Link>
  </div>
</div>

        <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Total Jobs Posted
          </p>
          <h2 className="mt-2 text-3xl font-bold text-blue-600">
            {jobs.length}
          </h2>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            Your Job Listings
          </h2>
        </div>

        {jobs.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
            <div className="mb-4 text-5xl">💼</div>

            <h3 className="text-xl font-semibold text-gray-800">
              No Jobs Posted Yet
            </h3>

            <p className="mt-2 text-gray-500">
              You haven't posted any jobs yet.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {jobs.map((job) => (
              <div
                key={job.id}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
              >
                <h3 className="text-xl font-bold text-gray-900">
                  {job.title}
                </h3>

                <p className="mt-2 font-medium text-blue-600">
                  {job.company}
                </p>

                <div className="mt-4 space-y-2 text-sm text-gray-600">
                  <p>📍 {job.location}</p>
                  <p>💼 {job.jobType}</p>
                  <p>📂 {job.category}</p>

                  {job.salary && (
                    <p>💰 {job.salary}</p>
                  )}
                </div>

                <p className="mt-4 line-clamp-3 text-sm text-gray-500">
                  {job.description}
                </p>
                <div className="mt-5">
            
<DeleteJobForm
  jobId={job.id}
  action={deleteJob}
/>

  <Link
    href={`/recruiter/jobs/${job.id}/edit`}
    className="inline-block rounded-xl bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700"
  >
    Edit Job
  </Link>
</div>

                <p className="mt-4 text-xs text-gray-400">
                  Posted:{" "}
                  {new Date(job.createdAt).toLocaleDateString("en-IN")}
                </p>
              </div>
            ))}
          </div>
        )}

      </div>
    </main>
  );
}
