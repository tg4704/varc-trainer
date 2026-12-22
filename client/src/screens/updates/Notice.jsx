// One bulletin, printed like a sheet from a college notice board: a pin, a
// number and a date, NOTICE underlined in the middle, the message, and an
// office signature with a stamp. Used by the note that drops in and by
// /updates. `children` goes under the signature (the buttons on the drop-in).
import { forwardRef } from "react";
import { cx } from "../../paper/ui.jsx";

const longDate = (d) =>
  new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" });

const Notice = forwardRef(function Notice({ b, as: Tag = "article", heading: H = "h2", className, children, ...rest }, ref) {
  return (
    <Tag ref={ref} className={cx("p-ntc", className)} {...rest}>
      <svg className="p-ntc__pin" viewBox="0 0 34 40" aria-hidden="true">
        <ellipse cx="21" cy="33" rx="9" ry="3.2" fill="rgba(26,33,49,.22)" />
        <path d="M17 24v11" stroke="#7D8590" strokeWidth="2" strokeLinecap="round" />
        <circle cx="17" cy="15" r="12" fill="#AE2329" />
        <circle cx="17" cy="13" r="8" fill="#C8383E" />
        <path d="M11.5 11.5a6 6 0 0 1 5-4" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <div className="p-ntc__ref">
        <span>No. {b.id}</span>
        <time dateTime={b.created_at}>{longDate(b.created_at)}</time>
      </div>
      <p className="p-ntc__word">Notice</p>
      <H className="p-ntc__t">{b.title}</H>
      {b.body && <p className="p-ntc__b">{b.body}</p>}
      <div className="p-ntc__sign">
        <span className="p-ntc__seal" aria-hidden="true">Graspr<small>office copy</small></span>
        <span className="p-ntc__hand">Team Graspr</span>
      </div>
      {children}
    </Tag>
  );
});
export default Notice;
