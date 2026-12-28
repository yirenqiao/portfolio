import { useEffect, useRef, useState } from "react";
import { FONT } from "../leak/story";
import { big, LEAKS, TOTAL } from "../leak/data";
import { Header } from "../shared/Header";
import { runHero } from "./hero";

interface Work { href: string; name: string; line: string; text: string; made: string; picture: string; more?: { href: string; text: string } }

const LARGE: Work[] = [
  { href: "./journey/", name: "Where light goes", line: "A journey through 26 scenes", picture: "journey", made: "React, TypeScript, WebGL2", text: "One grain of light travels from a far galaxy to the smallest place there is, and back. Each scene turns into the next through something in the picture: a planet passes in front, an eye blinks, a wave closes over you." },
  { href: "./leak/", name: "Spilled", line: "A data story about leaks", picture: "leak", made: "React, TypeScript, WebGL2, Python", text: `${LEAKS.length} data leaks from all over the world, ${big(TOTAL)} accounts, drawn as grains of gold. It shows which leaks weigh the most and what has changed: fewer passwords, more street addresses. All the leaks can be searched.` },
  { href: "https://yirenqiao.github.io/patch-first/", name: "What should you patch first?", line: "A data analysis for security teams", picture: "patch", made: "Python, SQL, React, Docker", text: "A company can repair only some of the weak spots in its software. This compares ways of choosing, using 277,366 published weaknesses and what attackers did with them in 2026.", more: { href: "https://github.com/yirenqiao/patch-first", text: "Code and method" } },
];

export function HomePage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [flat, setFlat] = useState(false);

  useEffect(() => {
    let stop: (() => void) | null = null, gone = false;
    const begin = () => { if (gone || !canvas.current) return; stop = runHero(canvas.current, matchMedia("(prefers-reduced-motion: reduce)").matches); if (!stop) setFlat(true); };
    Promise.race([document.fonts ? document.fonts.load(`800 40px ${FONT}`, "@") : null, new Promise((r) => setTimeout(r, 2500))]).then(begin, begin);
    return () => { gone = true; stop?.(); };
  }, []);

  return (
    <>
      <a className="skip" href="#works">Go to the works</a>
      <Header here="home" />
      <main>
        <section className={flat ? "hero flat" : "hero"}>
          {!flat && <canvas ref={canvas} aria-hidden="true" />}
          <div className="intro">
            <h1>Qiao Yiren</h1>
            <p>I make web pages that turn real data into something you can watch, move and search.</p>
            <p className="small">MSc Advanced Cyber Security, King’s College London</p>
          </div>
        </section>
        <div id="works">
          {LARGE.map((w) => (
            <article className="work" key={w.name}>
              <a className="picture" href={w.href} tabIndex={-1} aria-hidden="true"><img src={`./posters/${w.picture}.webp`} alt="" width={1600} height={900} loading="lazy" /></a>
              <div className="words">
                <h2><a href={w.href}>{w.name}</a></h2>
                <p className="line">{w.line}</p>
                <p>{w.text}</p>
                <p className="made">{w.made}</p>
                {w.more && <p><a href={w.more.href}>{w.more.text}</a></p>}
              </div>
            </article>
          ))}
        </div>
        <section className="also">
          <h2>Workplace AI tools</h2>
          <div>
            <p>14 small programs for everyday problems at work: finding a policy, checking an invoice before it is paid, seeing which attack got through. They run on one ordinary PC, and the documents stay inside the company.</p>
            <p><a href="https://github.com/yirenqiao/workplace-ai-tools">See the 14 programs on GitHub</a></p>
          </div>
        </section>
        <section className="also">
          <h2>How I work</h2>
          <div>
            <p>I decide on the theme and the order of the story. Generative AI writes most of the code and the text, and it made some of the pictures. Each page says what was made with AI, and where its numbers come from.</p>
            <p>Every page works with a keyboard, on a phone, and with motion switched off.</p>
          </div>
        </section>
      </main>
      <footer><a href="https://github.com/yirenqiao">github.com/yirenqiao</a></footer>
    </>
  );
}
