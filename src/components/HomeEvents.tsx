import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, ArrowRight, Trophy, BookOpen, Sparkles, Layers, ArrowUpRight } from "lucide-react";
import { useScrambleText } from "../hooks/useScrambleText.ts";
import { useTheme } from "../context/ThemeContext.tsx";
import { EventData, EventModal } from "./EventModal.tsx";

const TAG_CONFIG: Record<string, { color: string; bg: string; icon: React.ReactNode }> = {
  COMPETITION: { color: "#00ff66", bg: "bg-[#00ff66]", icon: <Trophy className="w-3 h-3" /> },
  "BRANCH ENTRY": { color: "#f59e0b", bg: "bg-amber-500", icon: <Sparkles className="w-3 h-3" /> },
  "BRANCH GALA": { color: "#f59e0b", bg: "bg-amber-500", icon: <Sparkles className="w-3 h-3" /> },
  WORKSHOP: { color: "#60a5fa", bg: "bg-blue-400", icon: <BookOpen className="w-3 h-3" /> },
  CAREER: { color: "#a78bfa", bg: "bg-violet-400", icon: <Layers className="w-3 h-3" /> },
  EVENT: { color: "#00ff66", bg: "bg-[#00ff66]", icon: <Calendar className="w-3 h-3" /> },
};

const tagCfg = (tag: string) => TAG_CONFIG[tag] || TAG_CONFIG["EVENT"];

const DEFAULT_FALLBACK_EVENTS: EventData[] = [
  {
    id: "cmu8n8hs9000569p49s2q3h3u",
    tag: "BRANCH ENTRY",
    dateTag: "29 OCT 2025",
    title: "Lumière — The Gala",
    subTitle: "29 OCTOBER 2025 · KALAM AUDITORIUM",
    slug: "LUMIERE_GALA",
    cardSub: "CSE Branch Entry · Kalam Auditorium",
    venue: "Kalam Auditorium",
    description:
      "The CSE branch entry programme at Kalam Auditorium, themed “Where Glam Meets Glow.” Organised by the Cipher Association with coordinated red, gold and black décor, it welcomed students into the department and reinforced a shared sense of collective identity.",
    fullDescription: [
      "The Department of Computer Science and Engineering (CSE) held its branch entry programme, “Lumière – The Gala,” on 29 October 2025 at the Kalam Auditorium. Organised by the Cipher Association, the event welcomed students into the department through a formal gathering centred on the theme “Where Glam Meets Glow.” The venue featured coordinated red, gold and black décor, floral arrangements, illuminated panels and a central Lumière backdrop.",
      "The programme gave students an opportunity to interact with peers and take part in a shared departmental event beyond academics, highlighting the role of the Cipher Association in organising student-led activities. It concluded as a formal branch entry that marked the students’ transition into the department and reinforced a sense of collective identity.",
    ],
    slides: [
      "/assets/lumiere/slide_01.jpg",
      "/assets/lumiere/slide_02.jpg",
      "/assets/lumiere/slide_03.jpg",
      "/assets/lumiere/slide_04.jpg",
      "/assets/lumiere/slide_05.jpg",
    ],
  },
  {
    id: "cmu8n8iiw000e69p4i44tugxb",
    tag: "COMPETITION",
    dateTag: "25 MAR 2026",
    title: "PROMPT OPS-2K26",
    subTitle: "25 MARCH 2026 · PROMPT ENGINEERING COMPETITION",
    slug: "PROMPT_OPS",
    cardSub: "AgentBlazer Club × Cipher",
    venue: "St Joseph Engineering College",
    description:
      "A technical competition on prompt engineering and AI tools by the AgentBlazer Club and Cipher. Track 1 covered invitation, logo and image recreation; Track 2 tested JSON conversion, Python debugging and a Gemini AI security prompt challenge.",
    fullDescription: [
      "Organized by the AgentBlazer Club and Cipher under the guidance of Ms. Nisha J Roche, Ms. Jaishma K, and HOD Dr. Melwyn D'Souza, this technical competition focused on prompt engineering and AI tools.",
      "The competition challenged students to leverage generative AI models across real-world problem sets including automated schema conversion, visual reconstruction, and secure prompt injection mitigation.",
    ],
    slides: [
      "/assets/promptops/slide_01.jpg",
      "/assets/promptops/slide_02.jpg",
      "/assets/promptops/slide_03.jpg",
      "/assets/promptops/slide_04.jpg",
    ],
  },
];

const HOME_EVENTS_CACHE_KEY = "cipher_events_cache_v2";

const getCachedEvents = (): EventData[] => {
  try {
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("cipher_home_events_cache");
      const stored = localStorage.getItem(HOME_EVENTS_CACHE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasOldStatic = parsed.some((e: EventData) =>
            (e.slides || []).some(
              (s) => s.includes("/assets/lumiere/") || s.includes("/assets/promptops/")
            )
          );
          if (!hasOldStatic) return parsed;
          localStorage.removeItem(HOME_EVENTS_CACHE_KEY);
        }
      }
    }
  } catch {}
  // Never flash fake/broken screenshot fallback cards before real API data arrives
  return [];
};

export const HomeEvents: React.FC = () => {
  const { theme } = useTheme();
  const { displayText, ref } = useScrambleText("Events & Workshops");
  const [events, setEvents] = useState<EventData[]>(getCachedEvents);
  const [selectedEvent, setSelectedEvent] = useState<EventData | null>(null);
  const [loading, setLoading] = useState<boolean>(() => getCachedEvents().length === 0);

  useEffect(() => {
    async function loadFeaturedEvents() {
      try {
        const res = await fetch("/api/public/events", { cache: "no-store" });
        if (res.ok) {
          const json = await res.json();
          if (Array.isArray(json.data) && json.data.length > 0) {
            // Filter by featuredOnHome !== false
            let displayable = json.data.filter((e: any) => e.featuredOnHome !== false);
            if (displayable.length === 0) {
              displayable = json.data.slice(0, 3);
            } else {
              displayable = displayable.slice(0, 4);
            }

            const mapped: EventData[] = displayable.map((e: any) => ({
              id: e.id,
              tag: e.tag || "EVENT",
              dateTag: e.dateTag || "UPCOMING",
              title: e.title,
              subTitle: e.subTitle || e.title,
              slug: e.slug || e.id,
              cardSub: e.cardSub || "Cipher Association",
              venue: e.venue || "St Joseph Engineering College",
              description: e.shortDesc || e.description || "",
              fullDescription: Array.isArray(e.fullDescription)
                ? e.fullDescription
                : typeof e.fullDescription === "string"
                ? (() => {
                    try {
                      return JSON.parse(e.fullDescription);
                    } catch {
                      return [e.fullDescription];
                    }
                  })()
                : [e.shortDesc || e.description || ""],
              slides:
                Array.isArray(e.slides) && e.slides.length > 0
                  ? e.slides.map((s: any) => (typeof s === "string" ? s : s.imageUrl)).filter(Boolean)
                  : e.posterUrl
                  ? [e.posterUrl]
                  : [],
            }));

            setEvents(mapped);
            try {
              localStorage.setItem(HOME_EVENTS_CACHE_KEY, JSON.stringify(mapped));
            } catch {}
            setLoading(false);
            return;
          }
        }
      } catch {
        // use fallback
      }
      setLoading(false);
    }

    loadFeaturedEvents();
  }, []);

  if (!loading && events.length === 0) {
    return null;
  }

  return (
    <section className="py-24 px-6 md:px-12 bg-gray-50/50 dark:bg-transparent border-t border-gray-200 dark:border-[#00ff66]/10 relative">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <div className="font-mono text-sm tracking-widest text-emerald-600 dark:text-[#00ff66] mb-3 font-bold">
              // GATHERINGS & SESSIONS
            </div>
            <div className="min-h-[76px] sm:min-h-[auto] flex items-center mb-1">
              <h2
                ref={ref}
                className="text-3xl xs:text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight font-sans text-black dark:text-white leading-tight"
                style={{ color: theme === "dark" ? "#ffffff" : "#000000" }}
              >
                {displayText}
              </h2>
            </div>
            <p className="mt-3 font-sans text-sm sm:text-base text-gray-600 dark:text-[#88aa90] max-w-xl">
              Flagship hackathons, hands-on technical bootcamps, and department galas hosted by Cipher.
            </p>
          </div>

          <Link
            to="/events"
            className="inline-flex items-center gap-2 self-start md:self-end px-4 py-2.5 rounded-xl font-mono text-xs font-bold text-emerald-700 dark:text-[#00ff66] bg-emerald-50 dark:bg-[#00ff66]/10 border border-emerald-200 dark:border-[#00ff66]/30 hover:bg-emerald-100 dark:hover:bg-[#00ff66]/20 transition-all group"
          >
            <span>VIEW ALL EVENTS</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Events Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[0, 1].map((k) => (
              <div
                key={k}
                className="rounded-2xl bg-white dark:bg-[#040e06] border border-gray-200 dark:border-[#00ff66]/15 overflow-hidden animate-pulse"
              >
                <div className="w-full h-44 bg-gray-200 dark:bg-[#081a0d]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-36 rounded bg-gray-200 dark:bg-[#00ff66]/10" />
                  <div className="h-5 w-2/3 rounded bg-gray-200 dark:bg-[#00ff66]/15" />
                  <div className="h-3 w-full rounded bg-gray-200 dark:bg-[#00ff66]/10" />
                  <div className="h-3 w-4/5 rounded bg-gray-200 dark:bg-[#00ff66]/10" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 ${
              events.length === 4
                ? "md:grid-cols-2 lg:grid-cols-4"
                : events.length === 2
                ? "md:grid-cols-2"
                : "md:grid-cols-2 lg:grid-cols-3"
            } gap-6`}
          >
            {events.map((event) => {
              const cfg = tagCfg(event.tag);
              return (
                <div
                  key={event.id}
                  onClick={() => setSelectedEvent(event)}
                  className="group relative rounded-2xl bg-white dark:bg-[#040e06] border border-gray-200 dark:border-[#00ff66]/20 hover:border-emerald-500 dark:hover:border-[#00ff66] transition-all duration-300 overflow-hidden cursor-pointer shadow-sm hover:shadow-xl dark:shadow-none dark:hover:shadow-[0_0_25px_rgba(0,255,102,0.2)] hover:-translate-y-1.5 flex flex-col"
                >
                  {/* Image Thumbnail */}
                  <div className="relative w-full h-44 overflow-hidden bg-gray-100 dark:bg-[#020703]">
                    {event.slides[0] ? (
                      <img
                        src={event.slides[0]}
                        alt={event.title}
                        loading="lazy"
                        decoding="async"
                        className="block w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-200 dark:bg-[#06160a]" />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-70" />

                    {/* Tag Badge */}
                    <div
                      className={`absolute top-3 left-3 flex items-center gap-1 px-2.5 py-1 rounded ${cfg.bg} text-black font-sans text-[10px] font-bold uppercase tracking-wider shadow`}
                    >
                      {cfg.icon} {event.tag}
                    </div>
                  </div>

                  {/* Card Content */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Organized By */}
                      {event.cardSub && (
                        <p className="font-mono text-[11px] font-bold text-emerald-600 dark:text-[#00ff66] uppercase tracking-wider mb-1.5 line-clamp-1">
                          {event.cardSub}
                        </p>
                      )}

                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-gray-500 dark:text-[#88aa90] tracking-wider uppercase mb-2">
                        <Calendar className="w-3 h-3 text-emerald-600 dark:text-[#00ff66]" /> {event.dateTag}
                      </div>

                      <h3 className="font-sans text-base sm:text-lg font-bold text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-[#00ff66] transition-colors leading-snug mb-2 line-clamp-2">
                        {event.title}
                      </h3>

                      <p className="font-sans text-xs sm:text-sm text-gray-600 dark:text-[#a0c0a8] leading-relaxed line-clamp-2 mb-4">
                        {event.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-gray-100 dark:border-[#00ff66]/10 flex items-center justify-between">
                      <span className="font-sans text-xs text-gray-500 dark:text-[#88aa90] flex items-center gap-1 font-medium">
                        <MapPin className="w-3 h-3 text-emerald-600 dark:text-[#00ff66]" />
                        {event.venue || "SJEC"}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-[#00ff66] group-hover:translate-x-0.5 transition-transform">
                        View More <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Modal for full event details */}
        <EventModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      </div>
    </section>
  );
};
