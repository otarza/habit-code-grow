import { starterStudentComments } from "@/data/starterStudentComments";

export function StudentComments() {
  return <section className="xm-section xm-comments" aria-labelledby="xm-comments-title"><div className="xm-shell">
    <div className="xm-intro"><h2 id="xm-comments-title">რას წერენ სტუდენტები გაკვეთილების ქვეშ</h2>
      <p>სიტყვასიტყვით, კურსის კომენტარებიდან.</p></div>
    <div className="xm-comments__list">{starterStudentComments.map(c => <figure key={c.text}>
      <blockquote>{c.text}</blockquote>
      <figcaption>{c.course === "ai" ? "ჩვენი AI კურსის სტუდენტი" : "AI Starter-ის სტუდენტი"}<span>გაკვეთილი: {c.lesson}</span></figcaption>
    </figure>)}</div>
  </div></section>;
}
