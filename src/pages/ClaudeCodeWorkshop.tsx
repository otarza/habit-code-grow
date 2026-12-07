import "./ClaudeCodeWorkshop.css";
import { type FormEvent, useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { ArrowRight, Check, CreditCard, Globe, Laptop, MessageSquareText, Send, ShieldCheck, Video, X } from "lucide-react";
import { CampaignFooter } from "@/components/campaign/CampaignFooter";
import { InlineFlittCheckout } from "@/components/campaign/InlineFlittCheckout";
import { SEO } from "@/components/SEO";
import { WORKSHOP_PRESALE_ENDS, WORKSHOP_PRICES, trackInitiateCheckout, workshopPhase } from "@/lib/checkout";
import { EMAIL_RE } from "@/lib/flitt";

// Claude Code — AI Workshop: Jan 9–10 2027, online (Zoom), no seat cap.
// ₾197 until Dec 31 23:59 Tbilisi, ₾330 from Jan 1, registration closes Jan 8 at midnight (see WORKSHOP_PRICES).
// Dev-only preview of a later phase: /claude-code-workshop?at=2027-01-02T12:00:00+04:00
const DATES = "9–10 იანვარი";
const HOURS = "11:00–16:00"; // TODO(owner): confirm session times (also in the confirmation email)
const TITLE = "Claude Code — AI Workshop";
const SUBTITLE = "ისწავლე ვებ-გვერდის და ონლაინ მაღაზიის შექმნა AI - ს გამოყენებით.";
const HERO_POINTS = [
  "ბარათებით გადახდა",
  "Telegram - ბოტი / ასისტენტი",
  "ყველაფერს მართავ AI ჩათიდან, უმარტივესად, ტელეფონით",
  "კოდის წერაც არ გჭირდება",
];

function useNow() {
  const [clock] = useState(() => {
    if (import.meta.env.DEV && typeof window !== "undefined") {
      const t = Date.parse(new URLSearchParams(window.location.search).get("at") ?? "");
      if (!Number.isNaN(t)) return () => t;
    }
    return () => Date.now();
  });
  const [now, setNow] = useState(clock);
  useEffect(() => {
    const id = window.setInterval(() => setNow(clock()), 30_000);
    return () => window.clearInterval(id);
  }, [clock]);
  return now;
}

// Hero demo: a chat command changes the site, a test payment goes through, the phone buzzes.
const DEMO_STEPS = 4;
function useDemoStep() {
  const [step, setStep] = useState(DEMO_STEPS - 1);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setStep(0);
    const id = window.setInterval(() => setStep(s => (s + 1) % (DEMO_STEPS + 1)), 2200);
    return () => window.clearInterval(id);
  }, []);
  return Math.min(step, DEMO_STEPS - 1);
}

function Demo() {
  const step = useDemoStep();
  return <div className="ccw-demo" aria-label="მაგალითი: Claude Code-ს ჩატში ეუბნები, რა შეცვალოს, საიტი იცვლება და Telegram-ში შეტყობინება მოდის">
    <div className="ccw-demo__chat">
      <div className="ccw-demo__bar"><span /><span /><span /><em>Claude Code</em></div>
      <div className="ccw-demo__msg ccw-demo__msg--me">დაამატე საიტზე ახალი პაკეტი: „კონსულტაცია“, ₾50. გადახდა Flitt-ით.</div>
      <div className={`ccw-demo__msg ccw-demo__msg--ai${step >= 1 ? " is-on" : ""}`}>
        <span className="ccw-demo__spark" aria-hidden="true" />
        <div><p>პაკეტი დავამატე, გადახდის ღილაკი შევაერთე და მობილურზე შევამოწმე.</p>
          <ul><li><Check size={14} aria-hidden="true" />index.html განახლდა</li><li><Check size={14} aria-hidden="true" />საიტი გამოქვეყნდა</li></ul></div>
      </div>
    </div>
    <div className={`ccw-demo__site${step >= 1 ? " is-on" : ""}`}>
      <div className="ccw-demo__url">შენი-საიტი.ge</div>
      <div className="ccw-demo__card"><span>ახალი</span><strong>კონსულტაცია</strong><b>₾50</b>
        <div className={`ccw-demo__pay${step >= 2 ? " is-paid" : ""}`}>{step >= 2 ? <><Check size={14} aria-hidden="true" />გადახდილია</> : "გადახდა ბარათით"}</div></div>
    </div>
    <div className={`ccw-demo__tg${step >= 3 ? " is-on" : ""}`} role="status">
      <Send size={16} aria-hidden="true" />
      <div><strong>შენი ბოტი · ახლა</strong><span>💰 ახალი გაყიდვა: კონსულტაცია — ₾50</span></div>
    </div>
  </div>;
}

const builds = [
  { icon: Globe, title: "ვებ-გვერდი და მაღაზია", body: "შენი ბიზნესის საიტი ან ონლაინ მაღაზია პროდუქტებით. Claude წერს კოდს, შენ ეუბნები, რა გინდა, და ამოწმებ შედეგს." },
  { icon: CreditCard, title: "ბარათით გადახდა", body: "Flitt-ის გადახდა პირდაპირ საიტზე. მყიდველი იხდის და დადასტურების წერილს ავტომატურად იღებს." },
  { icon: Send, title: "Telegram ბოტი / ასისტენტი", body: "ყოველი ახალი გაყიდვა, რეგისტრაცია თუ შეტყობინება იმ წამსვე შენს ტელეფონზეა." },
  { icon: MessageSquareText, title: "მართვა ტელეფონიდან", body: "ახალი ფასი, ახალი პროდუქტი, ახალი გვერდი — AI ჩატში ქართულად წერ, ტელეფონიდანაც, და ის აკეთებს." },
];

const days = [
  { label: "დღე 1", date: "9 იანვარი", title: "საიტი და გადახდა", items: [
    "Claude Code-ს ერთად ვაყენებთ და ვუსწორებთ უსაფრთხო სამუშაო გარემოს",
    "საიტს ნულიდან ვაშენებთ: სტრუქტურა, ტექსტი, დიზაინი, მობილური ვერსია",
    "საიტს ინტერნეტში ვაქვეყნებთ — საკუთარი ბმულით",
    "ვამატებთ Flitt-ის გადახდას და მყიდველის დადასტურების წერილს",
  ] },
  { label: "დღე 2", date: "10 იანვარი", title: "ბოტი და მართვა ჩატით", items: [
    "ვქმნით Telegram ბოტს და ვაკავშირებთ საიტთან",
    "ვაწყობთ შეტყობინებებს: ახალი გაყიდვა, ახალი ლიდი, შევსებული ფორმა",
    "საიტს ვმართავთ AI ჩატიდან — ტელეფონიდანაც: ფასები, პროდუქტები, ტექსტები",
    "ვწერთ CLAUDE.md-ს, რომ Claude-ს შენი პროექტი ყოველთვის ახსოვდეს",
  ] },
];

const fitYes = [
  "გაქვს ბიზნესი, სერვისი ან კურსი და გინდა, ონლაინ გაყიდო",
  "დაიღალე პროგრამისტის ლოდინით ყოველ პატარა ცვლილებაზე",
  "იყენებ ChatGPT-ს ან Claude-ს და გინდა, AI-მ საქმე გააკეთოს, არა მხოლოდ გიპასუხოს",
];
const fitNo = [
  "გინდა მხოლოდ ყურება — აქ ყველა ნაბიჯს შენც აკეთებ",
  "გჭირდება დიდი ონლაინ მაღაზია ასობით პროდუქტით და საწყობით",
  "არ გაქვს ლეპტოპი, რომელზეც პროგრამის დაყენება შეგიძლია",
];

export default function ClaudeCodeWorkshop() {
  const now = useNow();
  const phase = workshopPhase(now);
  const isPresale = phase === "presale";
  const closed = phase === "closed";
  const price = phase === "full" ? WORKSHOP_PRICES.full : WORKSHOP_PRICES.presale;
  const daysLeft = Math.max(1, Math.ceil((WORKSHOP_PRESALE_ENDS - now) / 86_400_000));

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [checkout, setCheckout] = useState<{ email: string; slot: string } | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  // A checkout opened at ₾197 closes if the presale ends mid-visit.
  useEffect(() => { setCheckout(null); }, [price.buttonId]);

  const submit = (slot: string) => (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!EMAIL_RE.test(value)) { setError("შეიყვანე სწორი ელ. ფოსტა"); return; }
    setError("");
    setCheckout({ email: value, slot });
    trackInitiateCheckout("workshop", { buttonId: price.buttonId, value: price.value });
  };

  const goToOffer = () => document.getElementById("ccw-offer")?.scrollIntoView({ behavior: "smooth", block: "start" });

  const buyBox = (slot: string) => closed
    ? <p className="ccw-closed">რეგისტრაცია დასრულდა. მომდევნო ვორქშოპის შესახებ მოგვწერე: hello@bitcamp.ge</p>
    : checkout?.slot === slot
      ? <div className="ccw-checkout">
        <button type="button" className="ccw-link" onClick={() => setCheckout(null)}>← {checkout.email} · შეცვლა</button>
        {price.buttonId ? <InlineFlittCheckout buttonId={price.buttonId} email={checkout.email} />
          : <p className="ccw-closed" role="alert">გადახდა ჯერ არ არის ჩართული.</p>}
      </div>
      : <form className="ccw-form" onSubmit={submit(slot)} noValidate>
        <label htmlFor={`ccw-email-${slot}`}>ელ. ფოსტა — აქ მიიღებ Zoom-ის ბმულს</label>
        <div className="ccw-form__row">
          <input id={`ccw-email-${slot}`} type="email" inputMode="email" autoComplete="email" autoCapitalize="off" autoCorrect="off" spellCheck={false}
            placeholder="email@example.com" value={email} aria-invalid={!!error}
            onChange={e => { setEmail(e.target.value); if (error) setError(""); }} />
          <button type="submit" className="ccw-btn">დაიწყე ₾{price.value}-ად <ArrowRight size={18} aria-hidden="true" /></button>
        </div>
        {error && <p className="ccw-form__error" role="alert">{error}</p>}
      </form>;

  const faqs: [string, string][] = [
    ["კოდის წერა მართლა არ მჭირდება?", "არა. კოდს Claude წერს. შენი საქმეა, აუხსნა, რა გინდა, და შეამოწმო, რა გამოვიდა. ყველა ნაბიჯს ეკრანზე ერთად ვაკეთებთ."],
    ["ნამდვილ გადახდებს მივიღებ?", "ვორქშოპზე გადახდას Flitt-ის სატესტო რეჟიმში ვაშენებთ — ყველაფერი ისე მუშაობს, როგორც რეალურად, ოღონდ ნამდვილი ფულის გარეშე. ნამდვილი გადახდების მისაღებად დაგჭირდება რეგისტრირებული ბიზნესი (ი/მ ან შპს) და Flitt-ის ანგარიში. როგორ გადახვიდე რეალურ რეჟიმზე, ნაბიჯ-ნაბიჯ გაჩვენებ."],
    ["Claude-ის გამოწერა ცალკე მჭირდება?", "დიახ. Claude Code მხოლოდ ფასიან გეგმაზე მუშაობს. დაგჭირდება Claude Pro — $20 თვეში, პირდაპირ claude.ai-ზე. ვორქშოპის ფასში არ შედის."],
    ["როგორ ტარდება?", `ონლაინ, Zoom-ში, ${DATES}, ორივე დღე ${HOURS} თბილისის დროით. Zoom-ის ბმულს და მოსამზადებელ ინსტრუქციას ელ. ფოსტაზე ვორქშოპამდე მიიღებ.`],
    ["ლაივში ვერ ვესწრები. რა ვქნა?", "ორივე დღე იწერება და ჩანაწერს ყველა მონაწილე იღებს. თუმცა ლაივში აშენება ბევრად მარტივია — კითხვას იქვე სვამ და იქვე გეხმარებით."],
    ["Windows მაქვს. გამომივა?", "კი. Claude Code Mac-ზეც და Windows-ზეც მუშაობს. დაყენების ინსტრუქციას ვორქშოპამდე გამოგიგზავნით, რომ პირველ დღეს ყველა მზად მოვიდეს."],
    ["რამდენი ადამიანი იქნება?", "ადგილები შეზღუდული არ არის — ვორქშოპი ონლაინაა. ფასი იზრდება 1 იანვარს, რეგისტრაცია სრულდება 8 იანვარს."],
  ];

  return <div className="ccw">
    <SEO title={`${TITLE} | BitCamp`} description={SUBTITLE} url="https://www.bitcamp.ge/claude-code-workshop" />
    <Helmet>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Serif+Georgian:wght@500;600;700&display=swap" />
    </Helmet>

    <header className="ccw-top"><div className="ccw-wrap ccw-top__in">
      <a href="/" className="ccw-top__brand">BitCamp</a>
      {!closed && <button type="button" className="ccw-btn ccw-btn--sm" onClick={goToOffer}>დაიწყე ₾{price.value}-ად</button>}
    </div></header>

    <main>
      <section className="ccw-hero"><div className="ccw-wrap ccw-hero__grid">
        <div className="ccw-hero__copy">
          <p className="ccw-kicker">ონლაინ ვორქშოპი · {DATES} · Zoom</p>
          <h1>{TITLE}</h1>
          <p className="ccw-lead">{SUBTITLE}</p>
          <ul className="ccw-points">{HERO_POINTS.map(t => <li key={t}><Check size={18} aria-hidden="true" />{t}</li>)}</ul>
          <ul className="ccw-facts">
            <li><strong>2 დღე</strong><span>{HOURS}</span></li>
            <li><strong>ლაივი</strong><span>+ ჩანაწერი</span></li>
            <li><strong>ქართულად</strong><span>ნულიდან</span></li>
          </ul>
          <div className="ccw-hero__buy">
            <div className="ccw-price">
              <strong>₾{price.value}</strong>
              {isPresale && <><s>₾{WORKSHOP_PRICES.full.value}</s><span>31 დეკემბრამდე · დარჩა {daysLeft} დღე</span></>}
              {phase === "full" && <span>რეგისტრაცია 8 იანვრამდე</span>}
            </div>
            {buyBox("hero")}
          </div>
        </div>
        <Demo />
      </div></section>

      <section className="ccw-section"><div className="ccw-wrap">
        <p className="ccw-kicker">რას ააშენებ</p>
        <h2>ორ დღეში — სისტემა, რომელიც შენ მაგივრად მუშაობს.</h2>
        <div className="ccw-builds">{builds.map(({ icon: Icon, title, body }, i) => <article key={title}>
          <span className="ccw-builds__n">0{i + 1}</span><Icon size={22} aria-hidden="true" /><h3>{title}</h3><p>{body}</p>
        </article>)}</div>
      </div></section>

      <section className="ccw-section ccw-section--paper"><div className="ccw-wrap ccw-story">
        <img src="/media/external/images/otar-profile-photo.png" alt="ოთარ ზაკალაშვილი" loading="lazy" />
        <div>
          <p className="ccw-kicker">რატომ ეს ვორქშოპი</p>
          <h2>BitCamp ზუსტად ამ სისტემაზე მუშაობს.</h2>
          <p>ჩემი საიტი, გადახდები და ბოტი, რომელიც ყოველ გაყიდვაზე მწერს — ყველაფერი Claude Code-ით ავაშენე და დღესაც ჩატიდან ვმართავ. ახალ ფასს, ახალ გვერდს ან მყიდველის წერილს პროგრამისტს აღარ ვთხოვ.</p>
          <p>ამ ვორქშოპზე გაჩვენებ ზუსტად იმას, რასაც თავად ვიყენებ ყოველდღე. ნელა, ნაბიჯ-ნაბიჯ და შენს კომპიუტერზე.</p>
          <p className="ccw-sign"><strong>ოთარ ზაკალაშვილი</strong><span>BitCamp-ის დამფუძნებელი · 3500+ სტუდენტი</span></p>
        </div>
      </div></section>

      <section className="ccw-section"><div className="ccw-wrap">
        <p className="ccw-kicker">პროგრამა</p>
        <h2>ორი დღე, {HOURS}.</h2>
        <div className="ccw-days">{days.map(d => <article key={d.label}>
          <header><span>{d.label}</span><em>{d.date}</em></header>
          <h3>{d.title}</h3>
          <ol>{d.items.map(item => <li key={item}>{item}</li>)}</ol>
        </article>)}</div>
      </div></section>

      <section className="ccw-section ccw-section--paper"><div className="ccw-wrap ccw-fit">
        <div><h2>შენთვისაა, თუ…</h2><ul>{fitYes.map(t => <li key={t}><Check size={18} aria-hidden="true" />{t}</li>)}</ul></div>
        <div><h2>შენთვის არ არის, თუ…</h2><ul className="ccw-fit__no">{fitNo.map(t => <li key={t}><X size={18} aria-hidden="true" />{t}</li>)}</ul></div>
      </div></section>

      <section className="ccw-section"><div className="ccw-wrap">
        <p className="ccw-kicker">რა დაგჭირდება</p>
        <h2>სამი რამ.</h2>
        <div className="ccw-needs">
          <article><Laptop size={22} aria-hidden="true" /><h3>ლეპტოპი</h3><p>Mac ან Windows, სადაც პროგრამის დაყენება შეგიძლია. ვორქშოპზე ლეპტოპით ვაშენებთ — მერე საიტს ტელეფონიდანაც მართავ.</p></article>
          <article><span className="ccw-needs__usd">$20</span><h3>Claude Pro</h3><p>$20 თვეში, claude.ai-ზე. Claude Code მხოლოდ ფასიან გეგმაზეა. ვორქშოპის ფასში არ შედის.</p></article>
          <article><Send size={22} aria-hidden="true" /><h3>Telegram</h3><p>ტელეფონზე — ბოტის შეტყობინებები აქ მოვა.</p></article>
        </div>
      </div></section>

      <section id="ccw-offer" className="ccw-section ccw-section--clay"><div className="ccw-wrap ccw-offer">
        <div className="ccw-offer__card">
          <p className="ccw-kicker">{TITLE}</p>
          <h2>{DATES} · ონლაინ</h2>
          <div className="ccw-price ccw-price--big">
            <strong>₾{price.value}</strong>
            {isPresale && <><s>₾{WORKSHOP_PRICES.full.value}</s><span>31 დეკემბრამდე</span></>}
          </div>
          <ol className="ccw-timeline" aria-label="ფასი თარიღების მიხედვით">
            <li className={isPresale ? "is-now" : "is-past"}><b>₾{WORKSHOP_PRICES.presale.value}</b><span>31 დეკემბრამდე</span></li>
            <li className={phase === "full" ? "is-now" : ""}><b>₾{WORKSHOP_PRICES.full.value}</b><span>1–8 იანვარი</span></li>
            <li><b>ვორქშოპი</b><span>{DATES}</span></li>
          </ol>
          <ul className="ccw-included">
            <li><Check size={16} aria-hidden="true" />2 ლაივ დღე Zoom-ში</li>
            <li><Video size={16} aria-hidden="true" />ორივე დღის ჩანაწერი</li>
            <li><Check size={16} aria-hidden="true" />ყველა შაბლონი და ბრძანება, რასაც ვიყენებთ</li>
            <li><Check size={16} aria-hidden="true" />რეალურ გადახდებზე გადასვლის ინსტრუქცია</li>
          </ul>
          {buyBox("offer")}
          <p className="ccw-guarantee"><ShieldCheck size={20} aria-hidden="true" /><span><strong>თანხის დაბრუნება.</strong> თუ პირველი დღის ბოლომდე მიხვდები, რომ შენთვის არ არის, მოგვწერე და თანხას სრულად დაგიბრუნებთ.</span></p>
        </div>
      </div></section>

      <section className="ccw-section"><div className="ccw-wrap ccw-faq">
        <h2>კითხვები</h2>
        <div>{faqs.map(([q, a], i) => <div className="ccw-faq__item" key={q}>
          <button type="button" aria-expanded={openFaq === i} aria-controls={`ccw-faq-${i}`} onClick={() => setOpenFaq(openFaq === i ? null : i)}>
            <span>{q}</span><span aria-hidden="true">{openFaq === i ? "−" : "+"}</span></button>
          <p id={`ccw-faq-${i}`} hidden={openFaq !== i}>{a}</p>
        </div>)}</div>
      </div></section>

      <section className="ccw-final"><div className="ccw-wrap">
        <h2>ახალი წელი დაიწყე საიტით, რომელიც თავად ყიდის.</h2>
        <p>{isPresale ? `₾${WORKSHOP_PRICES.presale.value} — მხოლოდ 31 დეკემბრამდე. 1 იანვრიდან ₾${WORKSHOP_PRICES.full.value}.` : closed ? "რეგისტრაცია დასრულდა." : "რეგისტრაცია 8 იანვარს სრულდება."}</p>
        {!closed && <button type="button" className="ccw-btn ccw-btn--light" onClick={goToOffer}>დაიწყე ₾{price.value}-ად <ArrowRight size={18} aria-hidden="true" /></button>}
      </div></section>
    </main>

    {!closed && <div className="ccw-sticky"><div><strong>₾{price.value}</strong><span>{isPresale ? "31 დეკემბრამდე" : DATES}</span></div>
      <button type="button" className="ccw-btn ccw-btn--sm" onClick={goToOffer}>დაიწყე</button></div>}

    <p className="ccw-disclaimer">Claude და Claude Code Anthropic-ის სავაჭრო ნიშნებია. BitCamp დამოუკიდებელი სასწავლო პლატფორმაა და Anthropic-თან კავშირი არ აქვს.</p>
    <CampaignFooter />
  </div>;
}
