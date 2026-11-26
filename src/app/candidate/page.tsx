
export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import prisma from "@/lib/prisma";

export default async function CandidateDashboard() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "CANDIDATE") {
    redirect("/recruiter");
  }

  // Fetch only this candidate's applications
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

  // Calculate dashboard statistics
  const totalApplications = applications.length;

  const pendingApplications = applications.filter(
    (application) => application.status === "PENDING"
  ).length;

  const shortlistedApplications = applications.filter(
    (application) => application.status === "SHORTLISTED"
  ).length;

  const rejectedApplications = applications.filter(
    (application) => application.status === "REJECTED"
  ).length;

  const stats = [
    {
      title: "Total Applications",
      value: totalApplications,
      icon: "📄",
      color: "text-blue-600",
    },
    {
      title: "Pending",
      value: pendingApplications,
      icon: "⏳",
      color: "text-yellow-600",
    },
    {
      title: "Shortlisted",
      value: shortlistedApplications,
      icon: "⭐",
      color: "text-green-600",
    },
    {
      title: "Rejected",
      value: rejectedApplications,
      icon: "❌",
      color: "text-red-600",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">

      {/* Navbar */}
      <nav className="flex flex-wrap items-center justify-between gap-4 bg-white px-6 py-5 shadow-sm md:px-10">
        <Link href="/" className="text-2xl font-bold text-blue-600">
          CareerHub
        </Link>

        <div className="flex flex-wrap items-center gap-5">
          <Link href="/" className="text-gray-600 hover:text-blue-600">
            Home
          </Link>

          <Link href="/jobs" className="text-gray-600 hover:text-blue-600">
            Find Jobs
          </Link>

          <form action="/api/logout" method="POST">
            <button
              type="submit"
              className="text-gray-600 hover:text-blue-600"
            >
              Logout
            </button>
          </form>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-6 py-10">

        {/* Welcome Section */}
        <section className="rounded-2xl bg-gradient-to-r from-blue-700 to-blue-500 p-8 text-white">
          <h1 className="text-3xl font-bold">
            Welcome Back, {user.name}! 👋
          </h1>

          <p className="mt-3 text-blue-100">
            Manage your job applications and explore new career opportunities.
          </p>

          <Link
            href="/jobs"
            className="mt-6 inline-block rounded-lg bg-white px-6 py-3 font-semibold text-blue-700 hover:bg-blue-50"
          >
            Explore Jobs →
          </Link>
        </section>

        {/* Statistics */}
        <section className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{item.title}</p>
                <span className="text-2xl">{item.icon}</span>
              </div>

              <h2 className={`mt-4 text-3xl font-bold ${item.color}`}>
                {item.value}
              </h2>
            </div>
          ))}
        </section>

        {/* Recent Applications */}
        <section className="mt-10 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-slate-900">
              Recent Applications
            </h2>

            <Link
              href="/candidate/applications"
              className="font-semibold text-blue-600 hover:text-blue-800"
            >
              View All Applications →
            </Link>
          </div>

          {applications.length === 0 ? (
            <div className="mt-6 rounded-xl border border-dashed border-gray-300 p-10 text-center">
              <p className="text-4xl">📄</p>
              <h3 className="mt-3 text-lg font-semibold text-gray-800">
                No Applications Yet
              </h3>
              <p className="mt-2 text-gray-500">
                Start exploring jobs and apply for positions that match your skills.
              </p>

              <Link
                href="/jobs"
                className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
              >
                Find Jobs
              </Link>
            </div>
          ) : (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[600px] text-left">
                <thead>
                  <tr className="border-b text-sm text-gray-500">
                    <th className="px-4 py-4">Job Role</th>
                    <th className="px-4 py-4">Company</th>
                    <th className="px-4 py-4">Applied Date</th>
                    <th className="px-4 py-4">Status</th>
                  </tr>
                </thead>

                <tbody>
                  {applications.slice(0, 5).map((application) => (
                    <tr
                      key={application.id}
                      className="border-b last:border-0 hover:bg-slate-50"
                    >
                      <td className="px-4 py-5 font-semibold text-slate-800">
                        {application.job.title}
                      </td>

                      <td className="px-4 py-5 text-gray-600">
                        {application.job.company}
                      </td>

                      <td className="px-4 py-5 text-gray-600">
                        {new Date(application.appliedAt).toLocaleDateString(
                          "en-IN"
                        )}
                      </td>

                      <td className="px-4 py-5">
                        <span
                          className={`rounded-full px-3 py-2 text-xs font-semibold ${
                            application.status === "SHORTLISTED"
                              ? "bg-green-100 text-green-700"
                              : application.status === "REJECTED"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                          }`}
                        >
                          {application.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Profile and Resume */}
        <section className="mt-8 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-white p-7 shadow-sm">
            <div className="text-3xl">👤</div>

            <h2 className="mt-4 text-xl font-bold text-slate-900">
              My Profile
            </h2>

            <p className="mt-2 text-gray-500">
              Manage your personal information, education and skills.
            </p>

            <Link
              href="/candidate/profile"
              className="mt-5 inline-block font-semibold text-blue-600 hover:text-blue-800"
            >
              View Profile →
            </Link>
          </div>

          <div className="rounded-2xl bg-white p-7 shadow-sm">
            <div className="text-3xl">📁</div>

            <h2 className="mt-4 text-xl font-bold text-slate-900">
              My Resume
            </h2>

            <p className="mt-2 text-gray-500">
              Upload and manage your resume to improve your job opportunities.
            </p>

            <Link
              href="/candidate/resume"
              className="mt-5 inline-block font-semibold text-blue-600 hover:text-blue-800"
            >
              Manage Resume →
            </Link>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="mt-10 bg-slate-900 py-6 text-center text-gray-400">
        © 2026 CareerHub. All rights reserved.
      </footer>

    </main>
  );
}
