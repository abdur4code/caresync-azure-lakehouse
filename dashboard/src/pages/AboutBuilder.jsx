import { Award, GraduationCap, MapPin, Mail } from "lucide-react";
import { BUILDER_PROFILE } from "../data/builderProfile";
import profileImg from "../../public/abdur_profile_picture.jpg"


const PROFILE_PHOTO_URL = profileImg;

/* Palette
   forest-deep  #0A3622   hero panel, headings
   forest       #0F5132   accents, icons, borders
   mist         #EEF5F0   quiet fills
   line         #DCE7E0   hairlines
   ink          #12201A   body text
*/

const FONT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=Instrument+Sans:wght@400;500;600&display=swap');

.ab-root { font-family: 'Instrument Sans', ui-sans-serif, system-ui, sans-serif; }
.ab-display { font-family: 'Bricolage Grotesque', 'Instrument Sans', ui-sans-serif, system-ui, sans-serif; }

@keyframes ab-rise {
  from { opacity: 0; transform: translateY(20px); }
  to   { opacity: 1; transform: none; }
}
.ab-rise { animation: ab-rise .8s cubic-bezier(.2,.7,.2,1) both; }
.ab-rise-late { animation-delay: .15s; }
@media (prefers-reduced-motion: reduce) {
  .ab-rise { animation: none; }
}
`;

function GitHubIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.05 11.05 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.07.78 2.15 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function LinkedInIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.72V1.72C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

/* Concentric arches that frame the portrait. Same centre as the photo arch. */
const RING_RADII = [170, 190, 210];
const RING_PATHS = RING_RADII.map(
  (r) => `M${220 - r} 460 V210 A${r} ${r} 0 0 1 ${220 + r} 210 V460`
);

function ArchPortrait({ src, name }) {
  return (
    <div className="relative mx-auto w-full max-w-[400px] lg:mr-0" style={{ aspectRatio: "440 / 460" }}>
      <svg
        viewBox="0 0 440 460"
        className="absolute inset-0 h-full w-full"
        fill="none"
        aria-hidden="true"
      >
        {RING_PATHS.map((d, i) => (
          <path key={i} d={d} stroke="white" strokeOpacity={0.22 - i * 0.05} strokeWidth="1" />
        ))}
      </svg>

      {/* Photo arch: 300 x 400 inside the 440 x 460 frame */}
      <div
        className="absolute overflow-hidden rounded-t-full bg-[#0F5132]"
        style={{ left: "15.909%", top: "13.043%", width: "68.182%", height: "86.957%" }}
      >
        {src ? (
          <img src={src} alt={name} className="h-full w-full object-cover grayscale" />
        ) : (
          <svg
            viewBox="0 0 100 133"
            preserveAspectRatio="xMidYMax slice"
            className="h-full w-full"
            role="img"
            aria-label="Profile photo placeholder"
          >
            <circle cx="50" cy="52" r="17" fill="#2F7A58" />
            <path d="M8 133 C8 96 28 80 50 80 C72 80 92 96 92 133 Z" fill="#2F7A58" />
          </svg>
        )}
      </div>
    </div>
  );
}

const heroBtn =
  "inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A3622]";

function Section({ title, aside, children }) {
  return (
    <section className="grid grid-cols-1 gap-6 border-t border-[#DCE7E0] pt-8 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-4">
        <div className="lg:sticky lg:top-8">
          <h3 className="ab-display text-2xl font-semibold tracking-tight text-[#0A3622]">
            {title}
          </h3>
          {aside}
        </div>
      </div>
      <div className="lg:col-span-8">{children}</div>
    </section>
  );
}

export default function AboutBuilder() {
  const p = BUILDER_PROFILE;
  const photoSrc = p.photoUrl || PROFILE_PHOTO_URL;
  const githubHandle = p.githubUrl?.split("/").filter(Boolean).pop();

  return (
    <div className="ab-root text-[#12201A]">
      <style>{FONT_CSS}</style>

      {/* Hero */}
      <header className="overflow-hidden rounded-[2rem] bg-[#0A3622] text-white">
        <div className="grid items-end gap-x-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="ab-rise px-7 pb-10 pt-10 md:px-14 md:pb-14 md:pt-14 lg:self-center">
            <h2 className="ab-display text-[3.25rem] font-semibold leading-[0.95] tracking-[-0.03em] md:text-7xl lg:text-[5.5rem]">
              {p.name.split(" ").map((part, i) => (
                <span key={i} className="block">
                  {part}
                </span>
              ))}
            </h2>

            <p className="mt-6 text-lg font-medium text-[#BFE3CF]">{p.role}</p>
            <p className="mt-3 max-w-md text-[15px] leading-7 text-white/75">{p.tagline}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={`mailto:${p.email}`}
                className={`${heroBtn} bg-white font-semibold text-[#0A3622] hover:bg-[#E3EFE7]`}
              >
                <Mail className="h-4 w-4" />
              </a>
              <a
                href={p.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${heroBtn} border border-white/30 font-medium text-white hover:bg-white/10`}
              >
                <LinkedInIcon className="h-4 w-4" />
              </a>
              <a
                href={p.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${heroBtn} border border-white/30 font-medium text-white hover:bg-white/10`}
              >
                <GitHubIcon className="h-4 w-4" />
                
                {githubHandle && <span className="text-white/60">@{githubHandle}</span>}
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/70">
              <span className="inline-flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#6FD6A3]" aria-hidden="true" />
                {p.availability}
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {p.location}
              </span>
            </div>
          </div>

          <div className="ab-rise ab-rise-late px-7 md:px-14 lg:px-0 lg:pr-12">
            <ArchPortrait src={photoSrc} name={p.name} />
          </div>
        </div>
      </header>

      <div className="mt-14 space-y-14 pb-6">
        {/* Engineering decisions */}
        <Section
          title="Engineering decisions behind CareSync"
          aside={
            <a
              href={p.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 rounded text-sm font-medium text-[#0F5132] underline decoration-[#0F5132]/30 underline-offset-4 transition-colors hover:decoration-[#0F5132] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F5132] focus-visible:ring-offset-2"
            >
              <GitHubIcon className="h-4 w-4" />
              View the ADF and Databricks source
            </a>
          }
        >
          <ul className="divide-y divide-[#DCE7E0]">
            {p.engineeringNotes.map((note) => (
              <li key={note.title} className="py-6 first:pt-0 last:pb-0">
                <p className="ab-display text-lg font-semibold text-[#0A3622]">{note.title}</p>
                <p className="mt-2 max-w-xl text-[15px] leading-7 text-slate-600">{note.detail}</p>
              </li>
            ))}
          </ul>
        </Section>

        {/* Credentials */}
        <Section title="Credentials">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-3xl bg-[#EEF5F0] p-6 md:p-7">
            <div className="grid h-12 w-12 flex-shrink-0 place-items-center rounded-full bg-[#0F5132] text-white">
              <Award className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="ab-display text-xl font-semibold text-[#0A3622]">
                {p.certification.title}
              </p>
              <p className="mt-0.5 text-sm text-slate-600">
                Microsoft, earned {p.certification.issued}
              </p>
            </div>
            <span className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-[#0F5132] ring-1 ring-[#0F5132]/20">
              {p.certification.code}
            </span>
          </div>

          <ul className="mt-8 divide-y divide-[#DCE7E0]">
            {p.education.map((ed) => (
              <li
                key={ed.degree}
                className="grid gap-x-6 gap-y-1 py-5 first:pt-0 sm:grid-cols-[9rem_1fr_auto] sm:items-baseline"
              >
                <span className="text-sm tabular-nums text-slate-500">{ed.period}</span>
                <div>
                  <p className="ab-display flex items-center gap-2 text-lg font-semibold text-[#0A3622]">
                    <GraduationCap className="h-4 w-4 flex-shrink-0 text-[#0F5132]" aria-hidden="true" />
                    {ed.degree}
                  </p>
                  <p className="mt-0.5 text-sm text-slate-600">{ed.institution}</p>
                </div>
                <span className="text-sm font-semibold text-[#0F5132]">{ed.score}</span>
              </li>
            ))}
          </ul>
        </Section>

        {/* Stack */}
        <Section title="Core stack">
          <div className="divide-y divide-[#DCE7E0]">
            {Object.entries(p.skills).map(([category, items]) => (
              <div
                key={category}
                className="grid gap-3 py-5 first:pt-0 last:pb-0 sm:grid-cols-[10rem_1fr]"
              >
                <p className="pt-1 text-sm font-medium text-slate-500">{category}</p>
                <ul className="flex flex-wrap gap-2">
                  {items.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full border border-[#0F5132]/20 bg-white px-3.5 py-1.5 text-sm text-[#0A3622]"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      </div>
    </div>
  );
}