import { Link } from "react-router-dom";
import { LegalDoc, Section } from "./LegalDoc.jsx";
import PageMeta from "../components/PageMeta.jsx";

const Mail = () => <a href="mailto:privacy@graspr.in">privacy@graspr.in</a>;

export default function Terms() {
  return (
    <LegalDoc title="Terms of Service" updated="14 December 2026">
      <PageMeta title="Terms of Service · Graspr" description="The terms for using Graspr to practise for CAT." />
      <p>
        These terms cover your use of Graspr, which is run by Tarun Gupta, an individual based in Bangalore,
        Karnataka, India. By using Graspr, with or without an account, you agree to them. If you don't agree, please
        don't use Graspr.
      </p>

      <Section title="Who can use Graspr">
        <p>You need to be 18 or older to use Graspr.</p>
      </Section>

      <Section title="Your account">
        <p>
          You can sign in with Google, with a code sent to your email, or with a password if you made one on the old
          Graspr. A code sent to your email signs you in, so keep your email account secure. You're responsible for
          what happens under your account. Tell us at <Mail /> if you think someone else has got into it.
        </p>
        <p>
          One account per person. Your username must not pretend to be someone else or be offensive. We may change a
          username that breaks this rule.
        </p>
      </Section>

      <Section title="Using Graspr without an account">
        <p>
          Without an account, your progress is saved for this browser only. Clearing the browser's data loses it, and
          we delete it after 60 days without a visit. Signing in keeps it for good.
        </p>
      </Section>

      <Section title="Points, streaks, badges and leaderboards">
        <p>
          Points, streaks and badges only track your practice. They have <b>no cash value</b>. You can't buy, sell or
          transfer them, or exchange them for money or anything else. We may correct them, for example to fix a
          scoring bug or to undo points gained by cheating.
        </p>
        <p>
          We may remove leaderboard entries that came from scripts, from several accounts run by one person, or from
          any other way of getting around the rules.
        </p>
      </Section>

      <Section title="Discussion rules">
        <p>The discussion under each daily set is for talking through those questions. Don't post:</p>
        <ul>
          <li>abuse, threats, harassment or hate of any kind;</li>
          <li>spam, ads or links that sell something;</li>
          <li>anyone's personal details, your own included;</li>
          <li>questions or solutions copied from paid tests or courses you don't have the right to share;</li>
          <li>anything illegal.</li>
        </ul>
        <p>
          A post that three people report is hidden until we look at it. We may remove posts and suspend accounts that
          break these rules. What you write stays yours. By posting it, you let us store it and show it to other
          Graspr users.
        </p>
      </Section>

      <Section title="Mock Doctor">
        <p>
          What you enter about your mocks is your own record, and only you can see it. The skills Mock Doctor
          suggests are based on what you typed, and they're suggestions, nothing more. Graspr isn't connected to any
          mock test series or coaching institute. The series names are only labels to help you sort your entries.
        </p>
      </Section>

      <Section title="Our content">
        <p>
          Graspr's questions, drills, explanations and design belong to us. You're welcome to use them to practise.
          Please don't copy them in bulk or publish them elsewhere.
        </p>
        <p>
          The CAT is conducted by the Indian Institutes of Management. Graspr has no connection with the IIMs or with
          the exam's conducting body.
        </p>
      </Section>

      <Section title="Fair use">
        <p>Don't use Graspr to:</p>
        <ul>
          <li>scrape content, run bots, or get around rate limits;</li>
          <li>run several accounts to move up the leaderboards;</li>
          <li>interfere with the security or normal running of the site.</li>
        </ul>
      </Section>

      <Section title="No promises about your score">
        <p>
          Graspr is a practice tool. We don't promise any CAT score, percentile or admission. We check our questions
          carefully, but some will have mistakes. If you find one, use Report a problem on that question.
        </p>
      </Section>

      <Section title="Changes to Graspr">
        <p>
          Features may change or stop. Graspr is free at the moment. If paid plans arrive, we'll tell you first, and
          you won't be charged unless you choose a plan yourself.
        </p>
      </Section>

      <Section title="Ending your use">
        <p>
          You can delete your account at any time from your Profile. It's immediate and permanent. We may suspend or
          close an account that breaks these terms, and we'll try to tell you why.
        </p>
      </Section>

      <Section title="Disclaimer and limit of liability">
        <p>
          Graspr is provided as it is, without warranties of any kind. As far as the law allows, we aren't liable for
          indirect or consequential losses that come from using it.
        </p>
      </Section>

      <Section title="Changes to these terms">
        <p>
          When these terms change, the date at the top changes too. For a change that matters, we'll also put a note
          on the home page.
        </p>
      </Section>

      <Section title="Governing law">
        <p>
          These terms are governed by the laws of India. Any dispute about them or about your use of Graspr is for
          the courts of Bangalore, Karnataka.
        </p>
      </Section>

      <Section title="Contact">
        <p>
          Questions about these terms: <Mail />. How we handle your data is in the{" "}
          <Link to="/privacy">Privacy Policy</Link>.
        </p>
      </Section>
    </LegalDoc>
  );
}
