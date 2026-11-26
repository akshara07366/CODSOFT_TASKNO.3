
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const instant = false;

export default async function RecruiterDashboard() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "RECRUITER") {
    redirect("/candidate");
  }

  // Fetch recruiter statistics
  const totalJobs = await prisma.job.count({
    where: {
      recruiterId: user.id,
    },
  });

  const applicationsReceived = await prisma.application.count({
    where: {
      job: {
        recruiterId: user.id,
      },
    },
  });

  // Your current Job model does not have a status field.
  const activeJobs = totalJobs;

  return (
    <main className="min-h-screen bg-gray-50">
      <nav className="flex items-center justify-between bg-white px-8 py-5 shadow-sm">
        <Link href="/" className="text-2xl font-bold text-blue-600">
          CareerHub
        </Link>

        <form action="/api/logout" method="POST">
          <button
            type="submit"
            className="rounded-lg border border-gray-300 px-4 py-2 text-gray-700 hover:bg-gray-100"
          >
            Logout
          </button>
        </form>
      </nav>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome Back, {user.name}!
        </h1>

        <p className="mt-2 text-gray-600">
          Manage your job postings and find the right candidates.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-3">

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-gray-500">Total Jobs</h2>
            <p className="mt-3 text-3xl font-bold text-blue-600">
              {totalJobs}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-gray-500">Applications Received</h2>
            <p className="mt-3 text-3xl font-bold text-green-600">
              {applicationsReceived}
            </p>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-gray-500">Active Jobs</h2>
            <p className="mt-3 text-3xl font-bold text-purple-600">
              {activeJobs}
            </p>
          </div>

        </div>

        <div className="mt-10 rounded-2xl bg-white p-8 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">
            Recruiter Actions
          </h2>

          <p className="mt-2 text-gray-600">
            Manage your recruitment activities from here.
          </p>

          <div className="mt-6 flex flex-wrap gap-4">
            <Link
              href="/recruiter/jobs"
              className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Manage Jobs
            </Link>

            <Link
              href="/recruiter/applications"
              className="rounded-lg border border-gray-300 px-5 py-3 font-semibold text-gray-700 hover:bg-gray-100"
            >
              View Applications
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
