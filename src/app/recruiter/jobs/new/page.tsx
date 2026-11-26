
import Link from "next/link";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

async function createJob(formData: FormData) {
  "use server";

  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "RECRUITER") {
    redirect("/candidate");
  }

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

  await prisma.job.create({
    data: {
      title,
      company,
      location,
      category,
      jobType,
      description,
      salary: salary || null,
      requirements: requirements || null,
      recruiterId: user.id,
    },
  });

  revalidatePath("/recruiter/jobs");
  revalidatePath("/jobs");

  redirect("/recruiter/jobs");
}

export default function NewJobPage() {
  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-3xl">

        <div className="mb-8">
          <Link
            href="/recruiter/jobs"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            ← Back to Manage Jobs
          </Link>

          <h1 className="mt-5 text-3xl font-bold text-gray-900">
            Post a New Job
          </h1>

          <p className="mt-2 text-gray-600">
            Fill in the details below to publish a new job opening.
          </p>
        </div>

        <form
          action={createJob}
          className="space-y-6 rounded-2xl bg-white p-6 shadow-sm md:p-8"
        >
          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Job Title *
            </label>
            <input
              type="text"
              name="title"
              required
              placeholder="e.g. Frontend Developer"
              className="w-full rounded-xl border border-gray-300 p-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Company Name *
            </label>
            <input
              type="text"
              name="company"
              required
              placeholder="Enter company name"
              className="w-full rounded-xl border border-gray-300 p-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Job Location *
            </label>
            <input
              type="text"
              name="location"
              required
              placeholder="e.g. Noida, India"
              className="w-full rounded-xl border border-gray-300 p-3 outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Job Category *
              </label>
              <input
                type="text"
                name="category"
                required
                placeholder="e.g. IT / Software"
                className="w-full rounded-xl border border-gray-300 p-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium text-gray-700">
                Job Type *
              </label>
              <select
                name="jobType"
                required
                defaultValue=""
                className="w-full rounded-xl border border-gray-300 bg-white p-3 outline-none focus:border-blue-500"
              >
                <option value="" disabled>Select job type</option>
                <option value="Full Time">Full Time</option>
                <option value="Part Time">Part Time</option>
                <option value="Internship">Internship</option>
                <option value="Remote">Remote</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Salary
            </label>
            <input
              type="text"
              name="salary"
              placeholder="e.g. ₹4-6 LPA"
              className="w-full rounded-xl border border-gray-300 p-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Job Description *
            </label>
            <textarea
              name="description"
              required
              rows={5}
              placeholder="Describe the job role and responsibilities..."
              className="w-full rounded-xl border border-gray-300 p-3 outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium text-gray-700">
              Requirements
            </label>
            <textarea
              name="requirements"
              rows={4}
              placeholder="Enter required skills, qualifications and experience..."
              className="w-full rounded-xl border border-gray-300 p-3 outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex flex-wrap gap-4 pt-2">
            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-7 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Publish Job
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
