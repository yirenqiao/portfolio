import { Footer, Header } from "../shared/Header";
import { count, KINDS, LAST, LEAKS, LISTED, percent, share, TAKEN } from "./data";
import { Explorer } from "./Explorer";
import { DISC_YEARS } from "./shapes";
import { Story } from "./Story";

const HELP = [
  ["Use a different password on every site", "A password manager remembers them for you. Then one leak opens only one door."],
  ["Turn on the second step at sign-in", "A leaked password alone is then not enough to get in."],
  ["Expect calls and letters that know your address", "Your details may come from a leak. Hang up, and call the number on the official site."],
] as const;
const addedIn = (year: number) => LEAKS.filter((l) => l.added === year);

export function LeakPage() {
  const hidden = LEAKS.filter((l) => l.name === null).length, date = new Date(`${TAKEN}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <>
      <a className="skip" href="#list">Go to the numbers</a>
      <main>
        <Story><Header here="leak" /></Story>
        <section className="help"><h2>Three things that help</h2><ol>{HELP.map(([title, text]) => <li key={title}><b>{title}</b><span>{text}</span></li>)}</ol></section>
        <Explorer />
        <section className="method">
          <h2>How this was counted</h2>
          <dl>
            <dt>What is in</dt><dd>{LEAKS.length} of the {count(LISTED)} entries on the list. They are verified and belong to one site. Spam lists, invented leaks, collections of stolen passwords and data from malware are out.</dd>
            <dt>Accounts</dt><dd>An account is not a person. If your address was in five leaks, you are counted five times.</dd>
            <dt>Years</dt><dd>The year is when the leak happened, and for some leaks the date is only approximate. Leaks can stay unknown for years, so the last columns may still grow.</dd>
            <dt>Passwords</dt><dd>The fall is not caused by late discoveries. Counted by the year in which a leak joined the list, it goes from {percent(share(addedIn(2016), "Passwords"))} in 2016 to {percent(share(addedIn(LAST), "Passwords"))} in {LAST}. The list only shows leaks that reached it, so it cannot say why.</dd>
            <dt>Names of sites</dt><dd>{hidden} sites are marked as sensitive by the list. They are counted here, and their names are left out.</dd>
            <dt>Source</dt><dd><a href="https://haveibeenpwned.com/API/v3">Have I Been Pwned</a>, CC BY 4.0, taken on {date}. The page keeps the name, date, size and {KINDS.length} kinds of data for each leak.</dd>
          </dl>
          <details><summary>The numbers behind the circles</summary>
            <table><thead><tr><th scope="col">Year</th><th scope="col">Leaks</th><th scope="col">With passwords</th><th scope="col">With street addresses</th></tr></thead>
              <tbody>{DISC_YEARS.map((y) => { const all = LEAKS.filter((l) => l.year === y); return <tr key={y}><th scope="row">{y}</th><td>{all.length}</td><td>{percent(share(all, "Passwords"))}</td><td>{percent(share(all, "Physical addresses"))}</td></tr>; })}</tbody></table>
          </details>
        </section>
        <section className="about">
          <h2>How it was made</h2>
          <p>The page is written in React and TypeScript. About 183,000 grains are drawn in real time with WebGL2, without a graphics library. React owns the text, the labels and the list. One loop outside React reads the scroll position and moves the grains.</p>
          <p>Theme and direction: Qiao Yiren. The code and the text were made with generative AI.</p>
        </section>
      </main>
      <Footer next={{ href: "../journey/", text: "Where light goes" }} />
    </>
  );
}
