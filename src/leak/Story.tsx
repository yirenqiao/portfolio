import { type ReactNode, useEffect, useRef, useState } from "react";
import { CHAPTERS } from "./chapters";
import type { Label } from "./shapes";
import { FONT, runStory, unitFor } from "./story";
import { count } from "./data";

const query = new URLSearchParams(location.search);

export function Story({ children }: { children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const says = useRef<(HTMLElement | null)[]>([]), tags = useRef<(HTMLElement | null)[]>([]);
  const [labels, setLabels] = useState<Label[]>([]);
  const [flat, setFlat] = useState(false);
  const [small] = useState(() => matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 700);

  useEffect(() => {
    if (flat) return;
    let stop: (() => void) | null = null, gone = false;
    const begin = () => {
      if (gone || !track.current || !stage.current || !canvas.current) return;
      stop = runStory({
        track: track.current, stage: stage.current, canvas: canvas.current, says: () => says.current, tags: () => tags.current, onLabels: setLabels,
        calm: matchMedia("(prefers-reduced-motion: reduce)").matches, ...(query.has("still") ? { still: Number(query.get("still")), middle: query.has("middle") } : {}),
      });
      if (!stop) setFlat(true);
    };
    // The first shape is drawn from the letter, so the font has to be there. Do not wait for it forever.
    const wait = document.fonts ? document.fonts.load(`800 40px ${FONT}`, "@") : Promise.resolve();
    Promise.race([wait, new Promise((r) => setTimeout(r, 3500))]).then(begin, begin);
    return () => { gone = true; stop?.(); };
  }, [flat]);

  return (
    <section className={flat ? "story flat" : "story"} aria-label="The story, in six scenes" ref={track}>
      <div className="stage" ref={stage}>
        {children}
        {!flat && <canvas ref={canvas} aria-hidden="true" />}
        {!flat && (
          <div className="tags" aria-hidden="true">
            {labels.map((l, i) => (
              <span key={`${l.scene}-${i}`} className={l.place} ref={(el) => { tags.current[i] = el; }}>{l.strong && <b>{l.strong}</b>}{l.text}</span>
            ))}
          </div>
        )}
        {CHAPTERS.map((c, k) => {
          const Title = k ? "h2" : "h1";
          return (
            <article key={c.title} className="say" ref={(el) => { says.current[k] = el; }}>
              {flat && <img src={`./stills/${k}.webp`} alt="" loading={k ? "lazy" : "eager"} />}
              <Title>{c.title}</Title>
              <p>{c.body}</p>
              {k === 0 && <p className="key"><i />One grain of gold is {count(unitFor(small))} accounts.</p>}
            </article>
          );
        })}
      </div>
    </section>
  );
}
