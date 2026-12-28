# Web pages from real data

Three pages in React, TypeScript and WebGL2, without a graphics library.

**See them here: https://yirenqiao.github.io/portfolio/**

![Spilled: the 22 largest leaks hold half of all accounts](public/posters/leak.webp)

| Page | What it is |
|---|---|
| **Home** | The first page, with a picture of 120,000 moving grains |
| **Where light goes** | One grain of light travels through 26 scenes, from a far galaxy to the smallest place there is, and back |
| **Spilled** | A data story about 971 data leaks from all over the world, with a list that can be searched |

## What the data story found

The data is the public list of [Have I Been Pwned](https://haveibeenpwned.com/API/v3), taken on 28 December 2026: 971 verified leaks that belong to one site, with 9.16 billion accounts.

- **Half of all accounts come from 22 leaks.**
- **Passwords are in fewer leaks.** 66 of 71 leaks in 2015 had them, and 14 of 103 in 2026.
- **Street addresses are in more leaks**: 11 of 71 in 2015, and 63 of 103 in 2026.

One idea did not survive the check. The time between a leak and its discovery seems to get shorter when it is counted by the year of the leak. Counted by the year in which a leak joined the list, it goes up and down: a median of 249 days in 2016, 444 in 2023 and 23 in 2026. Recent leaks that nobody has found yet are missing from the first way of counting, so the page does not make this claim.

## How it is built

```
src/leak/data.ts       reads the data and answers questions about it
src/leak/shapes.ts     turns the data into a place for every grain
src/leak/story.ts      reads the scroll position, moves the camera, draws
src/leak/Story.tsx     the text and the labels
src/leak/Explorer.tsx  the list with its search, choices and bars
src/journey/           the 26 scenes: text and sources in scenes.ts, the page in JourneyPage.tsx
src/engine/            the WebGL2 engines: grains, pictures, and the way from scene to scene
scripts/build_data.py  makes src/data/leaks.json from the public list
```

React owns the text, the labels and the state of the list. One loop outside React runs 60 times a second and only moves what React has made. This way a scroll does not make React render again.

- One grain stands for 50,000 accounts, or 200,000 on a phone. On a slow computer only the sharpness goes down. The number of grains stays, because it is the data.
- The numbers in the text are calculated from the data. The titles are written by hand, and a test checks them.
- Without WebGL2 the story shows still pictures. With motion switched off, the grains do not fly, and the journey becomes a page to read from top to bottom.

## Run it

Node 22 or newer.

```
npm ci
npm run dev                                        # http://localhost:5173
npm run build                                      # the finished pages, in dist/
npm test                                           # 9 tests of the data, the scroll and the list
npx playwright install chromium && npm run e2e     # 13 tests, each in 4 kinds of browser
python scripts/build_data.py && npm run build      # with today's data
```

The browser tests run on a computer, on a phone, with motion switched off, and without WebGL. They check the width, the errors in the console, the keyboard, and the accessibility rules of axe.

## Sources and licences

- The code is under Apache-2.0.
- The leaks are from Have I Been Pwned, CC BY 4.0. Sites that the list marks as sensitive are counted, but not named.
- The Sun, the Earth, the Earth at night, the stars and the simulated black hole are from NASA. They were cut and resized. NASA does not endorse this work.
- The other pictures in `public/scenes` were made with generative AI.
- The fonts are Bodoni Moda and Instrument Sans, SIL Open Font License 1.1.
- The sources of the facts in the journey are on its page.

Theme and direction: Qiao Yiren. The code and the text were made with generative AI.
