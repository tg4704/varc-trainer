import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAnalyticsConsent, grantAnalyticsConsent, denyAnalyticsConsent } from "../analytics.js";

// Analytics consent banner, in the paper style (MVP_PLAN.md §3.18). On phones
// it sits above the bottom nav bar rather than covering it.
export default function CookieConsent() {
  const [visible, setVisible] = useState(() => getAnalyticsConsent() === null);

  useEffect(() => {
    function reopen() { setVisible(true); }
    window.addEventListener("graspr:reopen-cookie-banner", reopen);
    return () => window.removeEventListener("graspr:reopen-cookie-banner", reopen);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-[70] flex justify-center px-3 pb-[calc(env(safe-area-inset-bottom)+72px)] md:px-4 md:pb-4"
      role="region"
      aria-label="Analytics cookies"
    >
      <div className="p-sheet flex w-full max-w-[640px] flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13.5px] leading-relaxed text-ink">
          Can we use analytics cookies to see which parts of Graspr people use? Logging in works without them.{" "}
          <Link to="/privacy" className="text-pen underline underline-offset-2">Privacy Policy</Link>
        </p>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={() => { denyAnalyticsConsent(); setVisible(false); }}
            className="p-btn p-btn--secondary min-h-[40px] text-[14px]"
          >
            No thanks
          </button>
          <button
            type="button"
            onClick={() => { grantAnalyticsConsent(); setVisible(false); }}
            className="p-btn p-btn--primary min-h-[40px] text-[14px]"
          >
            Allow analytics
          </button>
        </div>
      </div>
    </div>
  );
}
