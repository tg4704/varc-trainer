import { Link } from "react-router-dom";
import { LegalDoc, Section } from "./LegalDoc.jsx";
import PageMeta from "../components/PageMeta.jsx";
import { resetAnalyticsConsent } from "../analytics.js";

export default function Cookies() {
  return (
    <LegalDoc title="Cookie Policy" updated="14 December 2026">
      <PageMeta title="Cookie Policy · Graspr" description="What Graspr keeps in your browser, why, and how to change your choice." />
      <p>
        This is the short version of what Graspr keeps in your browser. The <Link to="/privacy">Privacy Policy</Link>{" "}
        covers what we collect in more detail.
      </p>

      <Section title="What Graspr needs to work">
        <p>
          Graspr keeps a few things in your browser's local storage: your sign-in token, a random guest ID if you
          haven't signed in, your cookie choice, and small notes such as the drill round you're in. Without them you
          couldn't stay signed in, a guest's progress couldn't be saved, and we'd ask the cookie question on every
          page. None of this is used to follow you to other sites, so it needs no consent.
        </p>
      </Section>

      <Section title="What we ask you about: analytics">
        <p>
          The one thing we ask permission for is product analytics (PostHog). It shows us which parts of Graspr get
          used and where people get stuck. It doesn't load, and nothing is sent, until you click <b>Accept</b> on the
          banner. If you click <b>Decline</b>, it never loads.
        </p>
      </Section>

      <Section title="What we don't use">
        <p>
          No advertising cookies, no tracking pixels and no ad networks. Graspr doesn't show ads, so there's nothing
          of that kind to opt out of.
        </p>
      </Section>

      <Section title="Changing your choice">
        <p>
          You can open the banner again at any time and switch between Accept and Decline. Your account and your
          practice aren't affected either way.
        </p>
        <p>
          <button type="button" className="p-linkbtn" onClick={resetAnalyticsConsent}>Change your cookie choice</button>
        </p>
      </Section>

      <Section title="Contact">
        <p>
          Questions about cookies or analytics: <a href="mailto:privacy@graspr.in">privacy@graspr.in</a>.
        </p>
      </Section>
    </LegalDoc>
  );
}
