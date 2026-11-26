
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export const instant = false;

async function updateJob(formData: FormData) {
  "use server";

  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "RECRUITER") redirect("/candidate");

  const jobId = String(formData.get("jobId") || "");

  const job = await prisma.job.findFirst({
    where: {
      id: jobId,
      recruiterId: user.id,
    },
  });

  if (!job) redirect("/recruiter/jobs");

  const title = String(formData.get("title") || "").trim();
  const company = String(formData.get("company") || "").trim();
  const location = String(formData.get("location") || "").trim();
  const category = String(formData.get("category") || "").trim();
  const jobType = String(formData.get("jobType") || "").trim();
  const description = String(formData.get("description") || "").trim();

  if (!title || !company || !location || !category || !jobType || !description) {
    throw new Error("Please fill in all required fields.");
  }

  const salary = String(formData.get("salary") || "").trim();
  const requirements = String(formData.get("requirements") || "").trim();

  await prisma.job.update({
    where: { id: jobId },
    data: {
      title,
      company,
      location,
      category,
      jobType,
      description,
      salary: salary || null,
      requirements: requirements || null,
    },
  });

  revalidatePath("/recruiter/jobs");
  revalidatePath("/jobs");

  redirect("/recruiter/jobs");
}

export default async function EditJobPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();

  if (!user) redirect("/login");
  if (user.role !== "RECRUITER") redirect("/candidate");

  const { id } = await params;

  const job = await prisma.job.findFirst({
    where: {
      id,
      recruiterId: user.id,
    },
  });

  if (!job) redirect("/recruiter/jobs");

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">

        <Link
          href="/recruiter/jobs"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          ← Back to Manage Jobs
        </Link>

        <h1 className="mb-2 mt-5 text-3xl font-bold text-gray-900">
          Edit Job
        </h1>

        <p className="mb-8 text-gray-600">
          Update the details of your job posting.
        </p>

        <form
          action={updateJob}
          className="space-y-6 rounded-2xl bg-white p-6 shadow-sm md:p-8"
        >
          <input type="hidden" name="jobId" value={job.id} />

          <div>
            <label className="mb-2 block font-medium">Job Title *</label>
            <input
              name="title"
              required
              defaultValue={job.title}
              className="w-full rounded-xl border border-gray-300 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Company *</label>
            <input
              name="company"
              required
              defaultValue={job.company}
              className="w-full rounded-xl border border-gray-300 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Location *</label>
            <input
              name="location"
              required
              defaultValue={job.location}
              className="w-full rounded-xl border border-gray-300 p-3"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block font-medium">Category *</label>
              <input
                name="category"
                required
                defaultValue={job.category}
                className="w-full rounded-xl border border-gray-300 p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">Job Type *</label>
              <select
                name="jobType"
                required
                defaultValue={job.jobType}
                className="w-full rounded-xl border border-gray-300 bg-white p-3"
              >
                <option value="Full Time">Full Time</option>
                <option value="Part Time">Part Time</option>
                <option value="Internship">Internship</option>
                <option value="Remote">Remote</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block font-medium">Salary</label>
            <input
              name="salary"
              defaultValue={job.salary || ""}
              placeholder="e.g. ₹4-6 LPA"
              className="w-full rounded-xl border border-gray-300 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Job Description *
            </label>
            <textarea
              name="description"
              required
              rows={5}
              defaultValue={job.description}
              className="w-full rounded-xl border border-gray-300 p-3"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Requirements</label>
            <textarea
              name="requirements"
              rows={4}
              defaultValue={job.requirements || ""}
              className="w-full rounded-xl border border-gray-300 p-3"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Save Changes
            </button>

            <Link
              href="/recruiter/jobs"
              className="rounded-xl border border-gray-300 px-7 py-3 font-semibold text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
