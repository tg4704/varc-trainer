import { Link } from "react-router-dom";
import { LegalDoc, Section } from "./LegalDoc.jsx";
import { resetAnalyticsConsent } from "../analytics.js";
import PageMeta from "../components/PageMeta.jsx";

const Mail = () => <a href="mailto:privacy@graspr.in">privacy@graspr.in</a>;

export default function Privacy() {
  return (
    <LegalDoc title="Privacy Policy" updated="15 December 2026">
      <PageMeta
        title="Privacy Policy · Graspr"
        description="What Graspr keeps about you, why, who else handles it, and your rights under India's DPDP Act 2023."
      />
      <p>
        Graspr is run by Tarun Gupta, an individual based in Bangalore, Karnataka, India. This page says what
        Graspr keeps about you, why it keeps it, who else handles it, and what you can do about it. If anything
        here is unclear, write to <Mail />.
      </p>

      <Section title="If you use Graspr without an account">
        <p>
          You can practise without signing in. The first time you visit, your browser makes a random ID and keeps
          it. That ID goes with every request, so your answers, levels, points, streak and daily sets are saved
          against it. We don't store your name, email address or IP address with it.
        </p>
        <p>
          If you sign in later, everything saved under that ID moves into your account. If you never sign in and
          don't come back for 60 days, we delete the ID and everything saved under it.
        </p>
      </Section>

      <Section title="What we keep when you have an account">
        <ul>
          <li><b>Your email address</b>, and the <b>username</b> other people see. You can change the username on your Profile.</li>
          <li>
            <b>How you sign in.</b> If you use Google, we get your Google account ID, name and email from Google. If you
            sign in with a code, we keep the code until it expires 10 minutes later. If you made a password on the old
            Graspr, we keep it only as a one-way hash.
          </li>
          <li>
            <b>Your practice:</b> each answer, whether it was right, how long it took and which skill it trained. Also
            your levels, points, streak, badges, daily sets, mixed sets and Sprint scores.
          </li>
          <li>
            <b>Your CAT:</b> the year you're taking it and the section you say needs the most work, if you tell us. We use
            them for the countdown and for what we suggest you practise. You can change them on your Profile.
          </li>
          <li>
            <b>Mock Doctor entries:</b> what you type about your mocks, such as the name, date, scores, percentiles, and
            the questions you lost with the reason and the time spent. Only you can see these.
          </li>
          <li>
            <b>Feedback and problem reports:</b> your note and rating, and the page you were on (we drop anything after
            the "?" in the address). A way to reach you is kept only if you choose to add one.
          </li>
        </ul>
      </Section>

      <Section title="What other people can see">
        <p>
          The leaderboards show your username, points and streak. You can keep yourself off them with the switch on
          your Profile. Nothing else about your practice or your mocks is shown
          to other users.
        </p>
        <p>
          The person who runs Graspr can see account activity in an admin view, to fix problems and act on reports.
        </p>
      </Section>

      <Section title="What we don't do">
        <p>
          Graspr doesn't run ads and doesn't sell your data. It doesn't send your answers or mock entries to
          any AI service. (The old Graspr sent written reasoning to an AI model to get feedback on it. That feature
          has been removed.)
        </p>
      </Section>

      <Section title="Technical data">
        <p>
          To stop abuse, the server counts requests from each IP address and slows down any address that sends too
          many. These counts live in memory for a few minutes and aren't saved to the database. Our hosting provider
          keeps logs of requests (the address asked for, the time, the IP address) for a limited time.
        </p>
        <p>
          If a page crashes, an error report goes to Sentry so we can fix it. It contains technical details such as
          the page, the browser and the error, not your answers.
        </p>
      </Section>

      <Section title="Analytics, only if you agree">
        <p>
          If you click Accept on the cookie banner, PostHog records which pages you open, what you click, and events
          such as finishing a drill or a daily set. These events aren't tied to your name or email address. Nothing
          loads before you accept, and you can change your choice at any time.
        </p>
        <p>
          <button type="button" className="p-linkbtn" onClick={resetAnalyticsConsent}>Change your cookie choice</button>
        </p>
      </Section>

      <Section title="What we keep in your browser">
        <ul>
          <li>A sign-in token, so you stay signed in.</li>
          <li>The guest ID described above, if you haven't signed in.</li>
          <li>Your cookie choice.</li>
          <li>
            A few small notes so the app remembers where you were: the drill round you're in, which sign-in prompts
            you've already seen, and any news item you've hidden.
          </li>
        </ul>
        <p>
          There are no advertising or cross-site tracking cookies. Clearing this site's data signs you out. If you
          were a guest, you start fresh, and the old guest data is deleted after 60 days. The{" "}
          <Link to="/cookies">Cookie Policy</Link> has the short version.
        </p>
      </Section>

      <Section title="Who else handles your data">
        <p>We share only what each one needs to do its job:</p>
        <ul>
          <li><b>Railway</b> hosts the app and the database.</li>
          <li><b>Cloudflare</b> sits in front of the site, so traffic passes through it.</li>
          <li><b>Resend</b> sends the emails with your sign-in codes.</li>
          <li><b>Google</b>, only if you choose Continue with Google.</li>
          <li><b>PostHog</b>, only if you accept analytics.</li>
          <li><b>Sentry</b> receives error reports.</li>
          <li>Police or regulators, only when the law requires it.</li>
        </ul>
        <p>Some of these providers process data on servers outside India.</p>
      </Section>

      <Section title="How long we keep it">
        <p>
          We keep your account data until you delete your account. Delete my account on your Profile removes the account
          and everything tied to it straight away. This can't be undone.
        </p>
        <p>
          Guest data is deleted after 60 days without a visit. Sign-in codes expire after 10 minutes.
        </p>
      </Section>

      <Section title="Your rights under the Digital Personal Data Protection Act, 2023">
        <ul>
          <li><b>See your data:</b> Download my data on your Profile gives you a copy of everything tied to your account.</li>
          <li><b>Correct it:</b> change your username on your Profile, or write to us about anything else.</li>
          <li><b>Erase it:</b> Delete my account on your Profile. It's immediate and permanent.</li>
          <li><b>Withdraw consent</b> for analytics at any time, with the cookie choice above.</li>
          <li>
            <b>Nominate</b> someone to use these rights for you if you die or can't act for yourself. Write to us to
            register them.
          </li>
        </ul>
        <p>
          <b>Grievance Officer:</b> Tarun Gupta, <Mail />, Bangalore, Karnataka, India. We aim to reply within 30 days.
          If you aren't satisfied with the reply, you can complain to the Data Protection Board of India.
        </p>
      </Section>

      <Section title="Age">
        <p>
          Graspr is for people aged 18 and over. We don't knowingly keep data about anyone younger. If you think
          someone under 18 is using Graspr, write to us and we'll delete their data.
        </p>
      </Section>

      <Section title="Security">
        <p>
          Traffic to Graspr is encrypted, passwords are stored only as hashes, and we limit how fast anyone can try to
          sign in. No system is perfectly safe. If a breach affects your personal data, we'll tell you and the
          authorities as the law requires.
        </p>
      </Section>

      <Section title="Changes to this policy">
        <p>
          When this policy changes, the date at the top changes too. For a change that matters, we'll also put a note
          on the home page.
        </p>
      </Section>

      <p>
        See also the <Link to="/terms">Terms of Service</Link>.
      </p>
    </LegalDoc>
  );
}
