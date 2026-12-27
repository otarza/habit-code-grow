import "./AIStarter10.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { SEO } from "@/components/SEO";
import { CampaignFooter } from "@/components/campaign/CampaignFooter";
import { InlineFlittCheckout } from "@/components/campaign/InlineFlittCheckout";
import { LessonTree } from "@/components/campaign/LessonTree";
import { PREVIEW_LESSONS, previewSrc } from "@/components/campaign/StarterCurriculum";
import { aiStarterCurriculum } from "@/data/aiStarterCurriculum";
import { aiStarterTestimonials } from "@/data/aiStarterTestimonials";
import { rememberAttributionRef } from "@/lib/attribution";
import { STARTER_10, trackInitiateCheckout } from "@/lib/checkout";
import { EMAIL_RE, loadFlitt } from "@/lib/flitt";

const PRICE = STARTER_10.value;
const OTAR = "/media/external/images/otar-profile-photo.png";
const REVIEWS = ["TuKa", "Ia Kiknadze", "Maia Pavliashvili", "David Demetradze"];

const MODULES = [
  { title: "AI პირველივე ცდაზე მიხვდება, რა გინდა", time: "1 სთ 53 წთ", text: "ისწავლი, როგორ ჩამოაყალიბო მოთხოვნა და რა კონტექსტი მიაწოდო AI-ს." },
  { title: "რთულ საქმეს ნაბიჯებად დაშლი", time: "2 სთ 56 წთ", text: "დიდ ამოცანას პატარა ნაწილებად დაყოფ და პასუხს ისეთ ფორმატში მიიღებ, როგორშიც გჭირდება." },
  { title: "AI შენი ხმით დაწერს", time: "1 სთ 57 წთ", text: "აღწერ შენი ბრენდის ხმას, შექმნი კონტენტს და მოამზადებ კონტენტის კალენდარს." },
];

const PROMPT = [
  ["როლი", "შენ ხარ პატარა კაფის SMM მენეჯერი."],
  ["დავალება", "დაწერე Facebook-პოსტი ჩვენს საახალწლო მენიუზე."],
  ["კონტექსტი", "კაფე ვაკეშია. ჩვენი სტუმრები ახალგაზრდა მშობლები არიან. ტონი — თბილი და მშვიდი."],
  ["ფორმატი", "სამი მოკლე წინადადება და ბოლოს ერთი კითხვა."],
];

const FAQ = [
  ["რატომ ღირს მხოლოდ ₾10?", "ეს საახალწლო და საშობაო შეთავაზებაა. მინდა, რაც შეიძლება მეტმა ადამიანმა გადადგას პირველი ნაბიჯი AI-ში. კურსი სრულია — იგივე 31 გაკვეთილი, რომელიც აქამდე ₾39 ღირდა."],
  ["ვისთვისაა ეს კურსი?", "მათთვის, ვინც AI-ს ახლა იწყებს, ან იყენებს და პასუხები არ მოსწონს. თუ ფიქრობ, რომ ტექნოლოგიებისგან შორს ხარ, ეს კურსი ზუსტად შენთვისაა."],
  ["მჭირდება პროგრამირება ან ინგლისური?", "არა. ყველა გაკვეთილი ქართულადაა და ნულიდან იწყება. ტელეფონიც საკმარისია."],
  ["როდის მივიღებ წვდომას?", "გადახდიდან რამდენიმე წუთში ელფოსტაზე მოგივა პირადი ბმული. გახსნი და იწყებ. წვდომა უვადოა."],
  ["რა მოხდება, თუ არ მომეწონა?", "შეძენიდან 5 დღის განმავლობაში მოგვწერე hello@bitcamp.ge-ზე იმ ელფოსტიდან, რომლითაც იყიდე, და თანხას სრულად დაგიბრუნებთ."],
  ["რამდენი დრო მჭირდება?", "დღეში 30 წუთი საკმარისია. სულ 6 საათი და 46 წუთი ვიდეოა — უყურებ, როცა გცალია."],
];

type Analytics = Window & {
  fbq?: (event: string, name: string, params?: Record<string, unknown>) => void;
  gtag?: (event: string, name: string, params?: Record<string, unknown>) => void;
};
function track(name: string, params: Record<string, unknown> = {}, standard = false) {
  const win = window as Analytics;
  win.fbq?.(standard ? "track" : "trackCustom", name, { content_ids: ["starter"], content_name: "starter-10", currency: "GEL", ...params });
  win.gtag?.("event", name, { item_id: "starter", item_variant: "starter-10", currency: "GEL", ...params });
}
const scrollBehavior = (): ScrollBehavior => window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default function AIStarter10() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<{ token: string; email: string } | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  const [offerVisible, setOfferVisible] = useState(false);
  const offer = useRef<HTMLElement>(null);
  const pay = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { rememberAttributionRef(); track("ViewContent", { value: PRICE }, true); }, []);

  const play = useCallback((slug: string, source: string) => {
    setPlaying(slug);
    track("StarterPreviewPlay", { lesson: slug, source });
  }, []);

  // Ads that promise free lessons link to #preview.
  useEffect(() => {
    if (window.location.hash !== "#preview") return;
    const timer = window.setTimeout(() => {
      play("intro", "link");
      document.getElementById("preview")?.scrollIntoView({ behavior: scrollBehavior() });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [play]);

  // The sticky button hides while the payment card itself is on screen.
  useEffect(() => {
    if (!offer.current) return;
    const observer = new IntersectionObserver(([entry]) => setOfferVisible(entry.isIntersecting), { threshold: 0.15 });
    observer.observe(offer.current);
    return () => observer.disconnect();
  }, []);

  const goToOffer = (source: string) => {
    track("StarterCtaClick", { source });
    loadFlitt().catch(() => undefined);
    input.current?.focus({ preventScroll: true });
    pay.current?.scrollIntoView({ behavior: scrollBehavior(), block: "start" });
  };

  const buy = async (event: React.FormEvent) => {
    event.preventDefault();
    const address = email.trim().toLowerCase();
    if (!EMAIL_RE.test(address)) {
      setError("შეამოწმე ელფოსტა — ამ მისამართზე მოგივა კურსის ბმული.");
      input.current?.focus();
      return;
    }
    setError("");
    setLoading(true);
    try {
      const response = await fetch(STARTER_10.orderUrl, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: address }) });
      const body = await response.json();
      if (!response.ok || !body.token) throw new Error(body.error || String(response.status));
      trackInitiateCheckout("starter", { buttonId: "", value: PRICE });
      track("Lead", { value: PRICE }, true);
      setOrder({ token: body.token, email: address });
      window.setTimeout(() => pay.current?.scrollIntoView({ behavior: scrollBehavior(), block: "start" }), 60);
    } catch (err) {
      console.error("[AIStarter10] order", err);
      setError("გადახდის ფორმა ვერ გაიხსნა. სცადე კიდევ ერთხელ ან მოგვწერე hello@bitcamp.ge");
    } finally {
      setLoading(false);
    }
  };

  const cta = (source: string, label = `დაიწყე ₾${PRICE}-ად`) =>
    <button type="button" className="xm-cta" onClick={() => goToOffer(source)}>{label}</button>;

  let lessonNumber = 0;
  return <div className="campaign-page xm">
    <SEO title={`ისწავლე AI საახალწლოდ — AI Starter ₾${PRICE} | BitCamp`}
      description={`საახალწლო და საშობაო შეთავაზება: AI Starter ₾${PRICE}. 31 მოკლე ვიდეოგაკვეთილი ქართულად, ნულიდან. უვადო წვდომა და 5-დღიანი გარანტია.`}
      url={`https://www.bitcamp.ge${STARTER_10.path}`} />
    <main>
      <section className="xm-hero"><div className="xm-shell xm-hero__grid">
        <div className="xm-hero__copy">
          <p className="xm-offerline">საახალწლო და საშობაო შეთავაზება</p>
          <h1>ახალი წელი AI&#8209;ს სწავლით დაიწყე.</h1>
          <p className="xm-lead">31 მოკლე გაკვეთილი ქართულად, ნულიდან. ნაბიჯ-ნაბიჯ გასწავლი, როგორ ამუშაო AI შენთვის.</p>
          <div className="xm-buyline">
            <p className="xm-price"><s aria-label="ძველი ფასი 39 ლარი">₾{STARTER_10.previousValue}</s><strong>₾{PRICE}</strong></p>
            {cta("hero")}
          </div>
          <p className="xm-small">ერთჯერადი გადახდა. უვადო წვდომა. თანხის დაბრუნების 5-დღიანი გარანტია.</p>
        </div>
        <figure className="xm-hero__tree"><LessonTree /><figcaption>31 ნათურა — 31 გაკვეთილი</figcaption></figure>
      </div></section>

      <section className="xm-section"><div className="xm-shell xm-demo">
        <div>
          <h2>ეს შენი ბრალი არ არის. AI-სთან მუშაობა უბრალოდ არავის უსწავლებია.</h2>
          <p>ერთ წინადადებას წერ და ზოგად პასუხს იღებ. იგივე თხოვნა ოთხ ნაწილად დაწერე და AI სულ სხვანაირად გიპასუხებს. ამას პირველივე მოდულში ისწავლი.</p>
        </div>
        <div className="xm-prompts">
          <div className="xm-prompt xm-prompt--weak"><h3>ასე წერს უმეტესობა</h3><p>დამიწერე პოსტი ჩემი კაფესთვის.</p></div>
          <div className="xm-prompt"><h3>ასე დაწერ შენ</h3>
            <dl>{PROMPT.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div>
        </div>
      </div></section>

      <section id="preview" className="xm-section xm-section--white"><div className="xm-shell">
        <div className="xm-intro"><h2>კურსი მთლიანად, გაკვეთილ-გაკვეთილ</h2>
          <p>სამი გაკვეთილი უფასოდ გახსენი აქვე. ნახე, როგორ ვხსნი, და მერე გადაწყვიტე.</p></div>
        {aiStarterCurriculum.topics.map((topic, m) => <article className="xm-module" key={topic.slug}>
          <LessonTree tier={m} className="xm-module__tree" />
          <div className="xm-module__copy"><h3>{MODULES[m].title}</h3><p>{MODULES[m].text}</p><p className="xm-small">{topic.lessons.length} გაკვეთილი, {MODULES[m].time}</p></div>
          <ol className="xm-lessons" start={lessonNumber + 1}>{topic.lessons.map(lesson => {
            lessonNumber += 1;
            const free = PREVIEW_LESSONS.has(lesson.slug);
            return <li key={lesson.slug} className={free ? "is-free" : ""}>
              <span className="xm-lessons__n">{lessonNumber}</span>
              {free ? <button type="button" onClick={() => play(lesson.slug, "curriculum")} aria-expanded={playing === lesson.slug}>{lesson.title}<em>უყურე უფასოდ</em></button> : <span>{lesson.title}</span>}
              <time>{clock(lesson.seconds)}</time>
              {playing === lesson.slug && <div className="xm-player"><iframe src={previewSrc(lesson.slug, lesson.videoId)} title={lesson.title}
                allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen /></div>}
            </li>;
          })}</ol>
        </article>)}
        <div className="xm-center">{cta("curriculum", `მინდა 31-ვე გაკვეთილი — ₾${PRICE}`)}</div>
      </div></section>

      <section className="xm-section"><div className="xm-shell xm-author">
        <img src={OTAR} alt="ოთარ ზაკალაშვილი" loading="lazy" width="420" height="420" />
        <div><h2>გამარჯობა, მე ოთარი ვარ</h2>
          <p>2010 წლიდან პროგრამისტი ვარ და BitCamp-ის დამფუძნებელი. ჩემს კურსებზე 3500-ზე მეტმა ადამიანმა ისწავლა.</p>
          <p>რთულ რაღაცებს მარტივად ვხსნი. პროგრამირება არ გჭირდება, ინგლისურიც არა — დღეში 30 წუთი საკმარისია.</p></div>
      </div>
      <div className="xm-shell xm-reviews">
        {REVIEWS.map(name => aiStarterTestimonials.find(t => t.name === name)).filter(Boolean).map(t => <figure key={t!.name}>
          <blockquote>{t!.quote}</blockquote><figcaption>{t!.name}, AI კურსის სტუდენტი</figcaption></figure>)}
      </div></section>

      <section className="xm-offer" id="offer" ref={offer}><div className="xm-shell xm-offer__grid">
        <div><p className="xm-offerline">საახალწლო და საშობაო შეთავაზება</p>
          <h2>მთელი კურსი ₾{PRICE}-ად</h2>
          <ul><li>31 ვიდეოგაკვეთილი, სულ 6 საათი და 46 წუთი</li><li>სამი მოდული ნულიდან, ქართულად</li><li>უვადო წვდომა ტელეფონიდან და კომპიუტერიდან</li><li>5 დღეში თანხას სრულად გიბრუნებთ, თუ არ მოგეწონა</li></ul>
        </div>
        <div className="xm-pay" ref={pay}>
          <p className="xm-price"><s aria-label="ძველი ფასი 39 ლარი">₾{STARTER_10.previousValue}</s><strong>₾{PRICE}</strong></p>
          {order ? <>
            <p className="xm-pay__email">კურსის ბმული მოვა აქ: <b>{order.email}</b> <button type="button" onClick={() => setOrder(null)}>შეცვლა</button></p>
            <InlineFlittCheckout key={order.token} token={order.token} email={order.email} />
          </> : <form onSubmit={buy} noValidate>
            <label htmlFor="xm-email">შენი ელფოსტა</label>
            <input id="xm-email" ref={input} type="email" inputMode="email" autoComplete="email" placeholder="saxeli@gmail.com" value={email}
              onChange={e => { setEmail(e.target.value); setError(""); }} aria-invalid={!!error} aria-describedby="xm-email-note" />
            <p id="xm-email-note" className={error ? "xm-error" : "xm-small"} role={error ? "alert" : undefined}>{error || "ამ მისამართზე მოგივა კურსის ბმული."}</p>
            <button type="submit" className="xm-cta" disabled={loading}>{loading ? "იხსნება…" : `გადახდაზე გადასვლა — ₾${PRICE}`}</button>
            <p className="xm-small">Visa, Mastercard, Apple Pay, Google Pay. ერთჯერადი გადახდა.</p>
          </form>}
        </div>
      </div></section>

      <section className="xm-section xm-section--white"><div className="xm-shell xm-faq"><h2>კითხვები</h2>
        <div>{FAQ.map(([q, a], i) => <details key={q} open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}</div>
      </div></section>
    </main>
    <CampaignFooter />
    <div className={`xm-sticky${offerVisible ? " is-hidden" : ""}`}><p className="xm-price"><s>₾{STARTER_10.previousValue}</s><strong>₾{PRICE}</strong></p>{cta("sticky", "დაიწყე")}</div>
  </div>;
}
