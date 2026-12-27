import { useEffect, useState } from "react";
import { ArrowRight, ChevronDown, Clock3, Lock, PlayCircle, Video, type LucideIcon } from "lucide-react";
import { aiStarterCurriculum as curriculum } from "@/data/aiStarterCurriculum";

// Free previews play from Bunny Stream (no YouTube branding or outbound links).
// Bunny video IDs in library 678241; lessons without one fall back to YouTube.
const BUNNY_LIBRARY = "678241";
const PREVIEW_BUNNY_IDS: Record<string, string> = {
  intro: "f1a8e486-b50c-4072-af74-fd192ca8cf76",
  "what-is-prompting": "1b7735dd-595b-46f3-8f82-8266a6213c07",
  "framework-step1": "cfa913a9-38dc-47b1-80f5-3d394c8f79a6",
};
// Free sample lessons that can be watched right on the landing page.
export const PREVIEW_LESSONS = new Set(["intro", "what-is-prompting", "framework-step1"]);
export const previewSrc = (slug: string, youtubeId: string) => PREVIEW_BUNNY_IDS[slug]
  ? `https://player.mediadelivery.net/embed/${BUNNY_LIBRARY}/${PREVIEW_BUNNY_IDS[slug]}?autoplay=true&loop=false&muted=false&preload=true&responsive=true`
  : `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`;

export type PreviewSource = "curriculum" | "hero" | "link";
// Ask the section to open a free preview from elsewhere on the page.
export type PreviewRequest = { slug: string; source: PreviewSource; nonce: number };
export const FIRST_PREVIEW_LESSON = "intro";

export type CurriculumModule = {
  n: string;
  title: string;
  subtitle: string;
  goal: string;
  icon: LucideIcon;
};

const formatClock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const formatTotal = (seconds: number) => {
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  return h ? `${h} სთ ${m} წთ` : `${m} წთ`;
};
const sum = (lessons: { seconds: number }[]) => lessons.reduce((total, l) => total + l.seconds, 0);

const allLessons = curriculum.topics.flatMap(t => t.lessons);

export function StarterCurriculum({ modules, ctaLabel, onCta, onPreview, onLockedLesson, previewRequest }: {
  modules: CurriculumModule[];
  ctaLabel: string;
  onCta: () => void;
  onPreview?: (lessonSlug: string, source: PreviewSource) => void;
  previewRequest?: PreviewRequest | null;
  // Paid lessons are locked; clicking one takes the visitor to the offer.
  onLockedLesson?: (lessonSlug: string) => void;
}) {
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const [playing, setPlaying] = useState<string | null>(null);
  const allOpen = open.size === curriculum.topics.length;

  // Open the requested preview: expand its module, play it, bring it into view.
  useEffect(() => {
    if (!previewRequest) return;
    const moduleIndex = curriculum.topics.findIndex(t => t.lessons.some(l => l.slug === previewRequest.slug));
    if (moduleIndex < 0) return;
    setOpen(prev => new Set(prev).add(moduleIndex));
    setPlaying(previewRequest.slug);
    onPreview?.(previewRequest.slug, previewRequest.source);
    const timer = window.setTimeout(() => {
      document.getElementById(`starter-lesson-${previewRequest.slug}`)?.scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        block: "start",
      });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [previewRequest]); // eslint-disable-line react-hooks/exhaustive-deps -- run once per request

  const toggle = (index: number) => setOpen(prev => {
    const next = new Set(prev);
    if (next.has(index)) next.delete(index);
    else next.add(index);
    return next;
  });

  return (
    <div className="starter-curriculum">
      <div className="starter-curriculum__summary">
        <span><Video aria-hidden="true" size={16} />{curriculum.topics.length} მოდული · {allLessons.length} გაკვეთილი</span>
        <span><Clock3 aria-hidden="true" size={16} />{formatTotal(sum(allLessons))} ვიდეო</span>
        <span><PlayCircle aria-hidden="true" size={16} />{PREVIEW_LESSONS.size} უფასო პრევიუ</span>
        <button type="button" onClick={() => setOpen(allOpen ? new Set() : new Set(curriculum.topics.map((_, i) => i)))}>
          {allOpen ? "ყველას აკეცვა" : "ყველას გაშლა"}
        </button>
      </div>

      <div className="starter-curriculum__modules">
        {curriculum.topics.map((topic, index) => {
          const meta = modules[index];
          const Icon = meta?.icon;
          const isOpen = open.has(index);
          const panelId = `starter-curriculum-${topic.slug}`;
          return (
            <section className={`starter-curriculum__module${isOpen ? " is-open" : ""}`} key={topic.slug}>
              <button type="button" className="starter-curriculum__header" aria-expanded={isOpen} aria-controls={panelId}
                onClick={() => toggle(index)}>
                {Icon && <span className="campaign-card-icon"><Icon aria-hidden="true" size={20} /></span>}
                <span className="starter-curriculum__heading">
                  <small>მოდული {meta?.n ?? index + 1} · {topic.lessons.length} გაკვეთილი · {formatTotal(sum(topic.lessons))}</small>
                  <strong>{meta?.title ?? topic.title}</strong>
                  {meta?.goal && <span>{meta.goal}</span>}
                </span>
                <ChevronDown className="starter-curriculum__chevron" aria-hidden="true" size={20} />
              </button>
              <ol id={panelId} className="starter-curriculum__lessons" hidden={!isOpen}>
                {topic.lessons.map((lesson, i) => {
                  const preview = PREVIEW_LESSONS.has(lesson.slug);
                  const isPlaying = playing === lesson.slug;
                  return (
                    <li key={lesson.slug} id={`starter-lesson-${lesson.slug}`} className={preview ? "is-preview" : undefined}>
                      {!preview ? (
                        <button type="button" className="starter-curriculum__lesson is-locked"
                          aria-label={`${lesson.title} — გაიხსნება კურსის შეძენის შემდეგ. ნახე შეთავაზება`}
                          onClick={() => onLockedLesson?.(lesson.slug)}>
                          <span className="starter-curriculum__index">{i + 1}</span>
                          <span className="starter-curriculum__title">{lesson.title}</span>
                          <Lock className="starter-curriculum__lock" aria-hidden="true" size={15} />
                          <span className="starter-curriculum__duration">{formatClock(lesson.seconds)}</span>
                        </button>
                      ) : (
                        <button type="button" className="starter-curriculum__lesson is-preview" aria-expanded={isPlaying}
                          aria-label={`${lesson.title} — ${isPlaying ? "დახურე პრევიუ" : "ნახე უფასო პრევიუ"}`}
                          onClick={() => {
                            setPlaying(isPlaying ? null : lesson.slug);
                            if (!isPlaying) onPreview?.(lesson.slug, "curriculum");
                          }}>
                          <span className="starter-curriculum__index">{i + 1}</span>
                          <span className="starter-curriculum__title">{lesson.title}</span>
                          <span className="starter-curriculum__preview" aria-hidden="true">
                            <PlayCircle size={15} />{isPlaying ? "დახურვა" : "უფასო პრევიუ"}
                          </span>
                          <span className="starter-curriculum__duration">{formatClock(lesson.seconds)}</span>
                        </button>
                      )}
                      {isPlaying && (
                        <div className="starter-curriculum__player">
                          <iframe
                            src={previewSrc(lesson.slug, lesson.videoId)}
                            title={lesson.title}
                            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                            allowFullScreen
                          />
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </section>
          );
        })}
      </div>

      <div className="starter-curriculum__cta">
        <p>ყველა {allLessons.length} გაკვეთილი, უვადო წვდომით.</p>
        <button type="button" className="campaign-cta" onClick={onCta}>
          <span>{ctaLabel}</span><ArrowRight aria-hidden="true" size={18} />
        </button>
      </div>
    </div>
  );
}
