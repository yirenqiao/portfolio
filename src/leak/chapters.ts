import { big, count, HALF, LAST, LEAKS, ofYear, percent, share, sum, TAKEN, TOTAL, withKind, dayOfYear } from "./data";
import { THEN } from "./shapes";

export interface Chapter { title: string; body: string }

const then = ofYear(THEN), now = ofYear(LAST), perLeak = (dayOfYear(TAKEN) + 1) / now.length;
const words = (n: number) => ({ "3": "three", "3.5": "three and a half", "4": "four" })[String(Math.round(n * 2) / 2)] ?? n.toFixed(1);

/** Every number in the text comes from the data, so a new download changes the text too. */
export const CHAPTERS: Chapter[] = [
  { title: "Nine billion accounts, spilled.", body: `Have I Been Pwned keeps a public list of data leaks from all over the world. ${LEAKS.length} of them are verified and belong to one named site. Together they hold ${big(TOTAL)} accounts.` },
  { title: "One year, two billion.", body: `Each column is the year when the leaks happened, and its height is the number of accounts. 2019 holds ${big(sum(ofYear(2019)))}. 2023 holds ${big(sum(ofYear(2023)))}.` },
  { title: `Half of it came from ${HALF.length} leaks.`, body: `The pearl blocks are the ${HALF.length} largest leaks. The other ${LEAKS.length - HALF.length} share the remaining half. A single leak can change the picture of a whole year.` },
  { title: "Fewer leaks hold passwords.", body: `Each circle is one leak. The filled pearl circles had passwords in them. In ${THEN} that was ${withKind(then, "Passwords")} of ${then.length} leaks. In ${LAST} it was ${withKind(now, "Passwords")} of ${now.length}.` },
  { title: "More of them know where you live.", body: `Silver shows the leaks of ${THEN}, gold the leaks of ${LAST}. Street addresses went from ${percent(share(then, "Physical addresses"))} to ${percent(share(now, "Physical addresses"))} of the leaks. You can change a password in a minute. Moving house takes longer.` },
  { title: `One leak every ${words(perLeak)} days.`, body: `The ring is the year ${LAST}, with January at the top. Each pearl is a leak on the day it happened: ${count(now.length)} so far, and these are only the ones that became public.` },
];
