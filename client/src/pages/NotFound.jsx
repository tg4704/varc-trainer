// Catch-all 404, inside the paper layout so the top bar is still there.
import PageMeta from "../components/PageMeta.jsx";
import { Button } from "../paper/ui.jsx";

export default function NotFound() {
  return (
    <div className="p-pg p-legal">
      <PageMeta title="Page not found · Graspr" />
      <header className="p-pg__head">
        <h1 className="p-pg__t">Page not found</h1>
        <p className="p-pg__sub">That link doesn't go anywhere. It may have moved, or the address has a typo.</p>
      </header>
      <div className="p-legal__cta">
        <Button to="/">Go to the home page</Button>
        <Button variant="line" to="/progress">See your progress</Button>
      </div>
    </div>
  );
}
