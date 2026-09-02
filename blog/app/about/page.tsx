import Link from "next/link";
import Win from "../components/Win";
import { aboutIntro, aboutSections } from "@/lib/about";

export const metadata = {
  title: "About — Optimal Frequencies",
  description: aboutIntro,
};

export default function Page() {
  return (
    <div className="max-w-3xl mx-auto px-3.5 py-10">
      <div className="text-center pb-4">
        <p className="lb-lab tracking-[0.34em]">░░░ who is broadcasting ░░░</p>
        <h1 className="font-fredoka font-bold text-[clamp(2rem,5vw,3rem)] leading-none my-1 text-[var(--deep-pink)]">
          about me
        </h1>
        <p className="italic text-[var(--muted-text)] m-0">{aboutIntro}</p>
      </div>

      <Win title={<>✎ about.txt</>}>
        <div className="about-prose">
          {aboutSections.map((s) => (
            <section key={s.title}>
              <h2>{s.title}</h2>
              {s.body.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </section>
          ))}
        </div>
      </Win>

      <p className="text-center mt-6 font-mono text-xs text-[var(--muted-text)] tracking-widest">
        <Link href="/">← back to the broadcast</Link>
      </p>
    </div>
  );
}
