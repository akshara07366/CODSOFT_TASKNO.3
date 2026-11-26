
"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export default function ResumePage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [uploadedUrl, setUploadedUrl] = useState("");

  const handleUpload = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage("");
    setUploadedUrl("");

    if (!file) {
      setMessage("Please select your resume first.");
      return;
    }

    if (
      file.type !== "application/pdf" ||
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setMessage("Please select a PDF file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setMessage("Resume must be smaller than 5 MB.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("resume", file);

      const response = await fetch("/api/resume/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Resume upload failed.");
      }

      setMessage(data.message || "Resume uploaded successfully!");
      setUploadedUrl(data.url);
      setFile(null);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-100 px-6 py-12">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow">

        <Link
          href="/candidate"
          className="text-blue-600 hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <h1 className="mt-6 text-3xl font-bold text-gray-800">
          Upload Your Resume
        </h1>

        <p className="mt-2 text-gray-600">
          Upload your latest resume to help recruiters
          discover your profile.
        </p>

        <form onSubmit={handleUpload} className="mt-8 space-y-6">
          <div>
            <label className="mb-2 block font-semibold text-gray-700">
              Select Resume (PDF only, maximum 5 MB)
            </label>

            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={(e) =>
                setFile(e.target.files?.[0] || null)
              }
              className="w-full rounded-lg border border-gray-300 p-3"
            />
          </div>

          {file && (
            <div className="rounded-lg bg-green-50 p-4 text-sm text-green-800">
              <p className="font-semibold">Selected File:</p>
              <p>{file.name}</p>
              <p>
                Size: {(file.size / 1024).toFixed(2)} KB
              </p>
            </div>
          )}

          {message && (
            <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
              {message}
            </div>
          )}

          {uploadedUrl && (
            <a
              href={uploadedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-blue-600 underline"
            >
              View Uploaded Resume
            </a>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Uploading..." : "Upload Resume"}
          </button>
        </form>
      </div>
    </main>
  );
}
