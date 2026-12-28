import { useEffect, useMemo, useState } from "react";
import { startJourney } from "../engine/journey.js";
import { FONT, unitFor } from "../leak/story";
import { Footer, Header } from "../shared/Header";
import { scenes, SOURCES, tagText, type Scene } from "./scenes";

function Text({ scene, flat }: { scene: Scene; flat: boolean }) {
  const first = scene.id === "start", last = scene.id === "end";
  return (
    <article className={first ? "st title" : last ? "st fin" : "st"} data-id={scene.id} data-scale={scene.scale} data-bridge={scene.bridge ?? ""} data-labels={JSON.stringify(scene.labels ?? [])}>
      {flat && scene.picture && <img className="still" src={`../scenes/${scene.picture}.webp`} alt="" loading="lazy" />}
      {scene.scale && <p className="scale">{scene.scale}</p>}
      {first ? <h1>{scene.title}</h1> : <h2>{scene.title}</h2>}
      {scene.text && <p className="body">{scene.text}</p>}
      {first && !flat && <p className="cue">Scroll to travel</p>}
      {(scene.id === "leak" || scene.id === "years") && <a className="more" href="../leak/">Read the full story, Spilled</a>}
      {last && <p><a className="btn" href="../leak/">Go on to Spilled</a></p>}
      {scene.id === "hole" && !flat && (
        <figure className="inset"><video src="../scenes/blackhole.mp4" poster="../scenes/blackhole.webp" muted loop playsInline preload="none" /><figcaption>Calculated by NASA. The view moves from the side to the top.</figcaption></figure>
      )}
      {scene.tag && <p className="tag">{tagText(scene.tag)}</p>}
    </article>
  );
}

export function JourneyPage() {
  const [flat, setFlat] = useState(false);
  const list = useMemo(() => scenes(unitFor(innerWidth < 760)), []);

  useEffect(() => {
    if (flat) return;
    let stop: (() => void) | null = null, gone = false;
    const begin = () => { if (gone) return; stop = startJourney(); if (!stop) setFlat(true); };
    Promise.race([document.fonts ? document.fonts.load(`800 40px ${FONT}`, "@") : null, new Promise((r) => setTimeout(r, 2500))]).then(begin, begin);
    return () => { gone = true; stop?.(); };
  }, [flat]);

  return (
    <>
      <a className="skip" href="#credit">Go to the sources</a>
      <main>
        <div id="run"><div id="stage">
          <Header here="journey" />
          {/* The engine draws on these elements and fills the empty ones. */}
          {!flat && <><canvas id="view" aria-hidden="true" /><canvas id="gold" aria-hidden="true" /><div id="shade" aria-hidden="true" /><svg id="lines" aria-hidden="true" /><div id="tags" aria-hidden="true" /><p id="bridge" aria-hidden="true" /></>}
          {list.map((s) => <Text key={s.id} scene={s} flat={flat} />)}
          {!flat && <nav id="depth" aria-label="Go to a scene, by size" />}
        </div></div>
        <section id="credit">
          <h2>Where the facts come from</h2>
          <dl className="sources">{SOURCES.map(([what, who, url]) => <div key={what}><dt>{what}</dt><dd><a href={url}>{who}</a></dd></div>)}</dl>
          <h3>Pictures</h3>
          <p>The Sun is from NASA’s Solar Dynamics Observatory (flare of 17 April 2016). The Earth and the simulated black hole are from NASA’s Goddard Space Flight Center Scientific Visualization Studio, the black hole calculated by Jeremy Schnittman. The Earth at night is from NASA Earth Observatory, and the stars are from Deep Star Maps 2020. They were cut and resized. NASA does not endorse this work.</p>
          <p>The other pictures were made with generative AI, or are calculated by this page while you watch.</p>
          <h3>How it was made</h3>
          <p>The page is written in React and TypeScript, and every scene is drawn with WebGL2, without a graphics library. The way from one scene to the next uses something inside the pictures: two circles that match, a blink, the light of a blind.</p>
          <p>Theme and structure: Yiren Qiao. The code and the text were made with generative AI.</p>
        </section>
      </main>
      <Footer next={{ href: "../leak/", text: "Spilled" }} />
    </>
  );
}
