import ApplyButton from "./ApplyButton";
export const instant = false;

import Link from "next/link";
import prisma from "@/lib/prisma";

export default async function JobDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Fetch the selected job from PostgreSQL
  const job = await prisma.job.findUnique({
    where: {
      id: id,
    },
  });

  if (!job) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-slate-900">
            Job Not Found
          </h1>

          <p className="mt-3 text-gray-500">
            This job may have been removed or does not exist.
          </p>

          <Link
            href="/jobs"
            className="mt-5 inline-block text-blue-600 hover:underline"
          >
            Back to Jobs
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">

      <nav className="flex items-center justify-between bg-white px-10 py-5 shadow-sm">
        <Link href="/" className="text-2xl font-bold text-blue-600">
          CareerHub
        </Link>

        <Link href="/jobs" className="text-gray-600 hover:text-blue-600">
          Browse Jobs
        </Link>
      </nav>

      <section className="mx-auto max-w-4xl px-6 py-12">
        <div className="rounded-2xl bg-white p-8 shadow-sm">

          <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-600">
            {job.category}
          </span>

          <h1 className="mt-6 text-3xl font-bold text-slate-900">
            {job.title}
          </h1>

          <p className="mt-3 text-lg font-semibold text-blue-600">
            {job.company}
          </p>

          <div className="mt-5 flex flex-wrap gap-4 text-gray-600">
            <span>📍 {job.location}</span>
            <span>💼 {job.jobType}</span>
            <span>💰 {job.salary || "Not specified"}</span>
          </div>

          <hr className="my-8" />

          <h2 className="text-xl font-bold text-slate-900">
            Job Description
          </h2>

          <p className="mt-3 whitespace-pre-line leading-7 text-gray-600">
            {job.description}
          </p>

          <h2 className="mt-8 text-xl font-bold text-slate-900">
            Requirements & Skills
          </h2>

          <p className="mt-3 whitespace-pre-line leading-7 text-gray-600">
            {job.requirements || "No specific requirements provided."}
          </p>

          <ApplyButton jobId={job.id} />

          <Link
            href="/jobs"
            className="mt-5 block text-center text-gray-500 hover:text-blue-600"
          >
            ← Back to All Jobs
          </Link>

        </div>
      </section>
    </main>
  );
}
