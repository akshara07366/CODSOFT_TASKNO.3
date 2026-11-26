
import prisma from "@/lib/prisma";
import JobsList from "./JobsList";

export const instant = false;

export default async function JobsPage() {
  const jobs = await prisma.job.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });

  const formattedJobs = jobs.map((job) => ({
    id: job.id,
    title: job.title,
    company: job.company,
    location: job.location,
    salary: job.salary || "Not specified",
    category: job.category,
    type: job.jobType,
    description: job.description,
  }));

  return <JobsList jobs={formattedJobs} />;
}
