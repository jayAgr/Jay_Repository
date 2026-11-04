"use client";

export default function WorkspaceError({ reset }: { reset: () => void }) {
  return (
    <section>
      <h1>Unable to load your workspace</h1>
      <p>Please try again. If the problem continues, check your connection.</p>
      <button className="button" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
