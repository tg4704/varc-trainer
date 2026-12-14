// Shared layout for /privacy, /terms and /cookies in the paper style: plain
// long-form text, a readable measure, nothing decorative.
export function LegalDoc({ title, updated, children }) {
  return (
    <div className="p-pg p-legal">
      <header className="p-pg__head">
        <h1 className="p-pg__t">{title}</h1>
        <p className="p-pg__sub">Last updated {updated}</p>
      </header>
      <div className="p-legal__body">{children}</div>
    </div>
  );
}

export function Section({ title, children }) {
  return (
    <section className="p-legal__sec">
      <h2 className="p-pg__h2">{title}</h2>
      {children}
    </section>
  );
}
