
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50">
      {/* Navbar */}
      <nav className="flex items-center justify-between bg-white px-10 py-5 shadow-sm">
        <h1 className="text-2xl font-bold text-blue-600">
          CareerHub
        </h1>

        <div className="flex items-center gap-8">
          <Link href="/" className="text-gray-700 hover:text-blue-600">
            Home
          </Link>
          <Link href="/jobs" className="text-gray-700 hover:text-blue-600">
            Find Jobs
          </Link>
          <Link href="/login" className="text-gray-700 hover:text-blue-600">
            Login
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            Sign Up
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-6 py-24 text-center">
        <p className="mb-4 font-semibold text-blue-600">
          YOUR CAREER, YOUR FUTURE
        </p>

        <h2 className="mx-auto max-w-3xl text-5xl font-bold text-slate-900">
          Find Your Dream Job and Build Your Future
        </h2>

        <p className="mx-auto mt-6 max-w-xl text-lg text-gray-600">
          Discover exciting opportunities, connect with top employers,
          and take the next step in your career.
        </p>

        {/* Search Bar */}
        <div className="mx-auto mt-10 flex max-w-2xl flex-col gap-3 rounded-xl bg-white p-3 shadow-lg sm:flex-row">
          <input
            type="text"
            placeholder="Job title or keyword"
            className="flex-1 rounded-lg border p-3 outline-none"
          />

          <button className="rounded-lg bg-blue-600 px-8 py-3 font-semibold text-white hover:bg-blue-700">
            Search Jobs
          </button>
        </div>

        <p className="mt-5 text-sm text-gray-500">
          Popular: Developer · Designer · Data Analyst · Marketing
        </p>
      </section>

      {/* Features */}
      <section className="mx-auto grid max-w-6xl gap-6 px-6 pb-20 md:grid-cols-3">
        {[
          {
            icon: "💼",
            title: "Explore Jobs",
            description: "Discover opportunities that match your skills."
          },
          {
            icon: "📄",
            title: "Upload Resume",
            description: "Showcase your experience to potential employers."
          },
          {
            icon: "🚀",
            title: "Grow Your Career",
            description: "Connect with recruiters and achieve your goals."
          }
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl bg-white p-8 text-center shadow-sm"
          >
            <div className="text-4xl">{item.icon}</div>
            <h3 className="mt-4 text-xl font-bold text-slate-800">
              {item.title}
            </h3>
            <p className="mt-3 text-gray-600">
              {item.description}
            </p>
          </div>
        ))}
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 px-6 py-8 text-center text-white">
        <h3 className="text-xl font-bold">CareerHub</h3>
        <p className="mt-2 text-sm text-gray-400">
          Connecting Talent with Opportunity.
        </p>
        <p className="mt-4 text-sm text-gray-500">
          © 2026 CareerHub. All rights reserved.
        </p>
      </footer>
    </main>
  );
}
