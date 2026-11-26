
"use client";

type DeleteJobFormProps = {
  jobId: string;
  action: (formData: FormData) => void | Promise<void>;
};

export default function DeleteJobForm({
  jobId,
  action,
}: DeleteJobFormProps) {
  return (
    <form action={action} className="mt-3">
      <input type="hidden" name="jobId" value={jobId} />

      <button
        type="submit"
        onClick={(event) => {
          if (!window.confirm("Are you sure you want to delete this job?")) {
            event.preventDefault();
          }
        }}
        className="rounded-xl bg-red-600 px-5 py-2 font-medium text-white hover:bg-red-700"
      >
        Delete Job
      </button>
    </form>
  );
}
