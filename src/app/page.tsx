import Link from "next/link";

const workflow = [
  {
    step: "01",
    title: "Capture an opportunity",
    description:
      "Give an idea a place to land, whether it’s a lab, program, or project.",
  },
  {
    step: "02",
    title: "Choose the next action",
    description:
      "Turn interest into a clear step, with a follow-up date when needed.",
  },
  {
    step: "03",
    title: "Keep the bigger picture",
    description:
      "See what needs attention and how each opportunity is progressing.",
  },
];

export default function HomePage() {
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <Link className="brand" href="/" aria-label="Fieldnotes home">
          <span className="brand-mark" aria-hidden="true">
            f.
          </span>
          Fieldnotes
        </Link>
        <span className="header-label">A personal pre-med command center</span>
      </header>
      <main id="main">
        <section className="hero" aria-labelledby="hero-title">
          <p className="eyebrow">A little clarity for the path ahead</p>
          <h1 id="hero-title">
            Big ambitions.
            <br />
            <span>Clear next steps.</span>
          </h1>
          <p className="hero-description">
            A home for the opportunities you’re exploring and the actions that
            move them forward. Built one thoughtful step at a time.
          </p>
          <Link className="button" href="/login">
            Sign in to your workspace <span aria-hidden="true">↗</span>
          </Link>
          <p className="development-note">
            <span className="status-dot" aria-hidden="true" />
            Private planning · Opportunities, experiences, and next steps
          </p>
        </section>
        <section
          className="workflow"
          id="first-workflow"
          aria-labelledby="workflow-title"
        >
          <div className="section-heading">
            <div>
              <p className="eyebrow">Starting small, building with purpose</p>
              <h2 id="workflow-title">One opportunity. One next step.</h2>
            </div>
            <span className="phase-label">Personal workspace</span>
          </div>
          <div className="workflow-grid">
            {workflow.map((item) => (
              <article className="workflow-card" key={item.step}>
                <span className="step-number">{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </article>
            ))}
          </div>
          <aside className="scope-note" aria-label="Current development status">
            <strong>The foundation is here.</strong> Your private workspace
            connects opportunities, actions, people and planning. External
            integrations remain optional and unconnected.
          </aside>
        </section>
      </main>
      <footer className="site-footer">
        <span>Fieldnotes · Working project name</span>
        <span>Build steadily. Stay curious.</span>
      </footer>
    </>
  );
}
