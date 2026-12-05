"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="card">
      <h1>Something went wrong</h1>
      <p className="mb-4">Check that the database is running, then try again.</p>
      <button className="btn" onClick={reset}>Try again</button>
    </div>
  );
}
