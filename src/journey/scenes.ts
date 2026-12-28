import { big, count, LEAKS, ofYear, sum, TOTAL, YEARS } from "../leak/data";

export interface Scene {
  id: string;
  /** how large the things in the picture are */
  scale?: string;
  title: string;
  text?: string;
  /** a line that appears while one scene turns into the next */
  bridge?: string;
  /** [x, y, text] in the picture, from 0 to 1 */
  labels?: [number, number, string][];
  picture?: string;
  tag?: "ai" | "drawn" | string;
}

const middle = [...LEAKS].sort((a, b) => a.accounts - b.accounts)[Math.floor(LEAKS.length / 2)]!.accounts;
const rounded = (n: number) => count(Math.round(n / 1e5) * 1e5);

export const scenes = (accountsPerGrain: number): Scene[] => [
  { id: "start", title: "Where light goes", text: "From far out in space to the smallest place there is, and back out again. Follow one grain of light.", bridge: "To the ring of light" },
  { id: "galaxy", scale: "4.4 billion light-years", title: "Light that left 4.4 billion years ago", text: "Light from a far galaxy bends around a nearer one and reaches us as a ring. When it set out, the Earth was still young.", bridge: "To one star in a galaxy", picture: "ring", tag: "ai", labels: [[0.905, 0.3, "The far galaxy<br>4.42 billion light-years away"], [0.674, 0.6, "The nearer galaxy, NGC 6505<br>590 million light-years away"]] },
  { id: "sun", scale: "150 million km", title: "The Sun, 8 minutes and 19 seconds ago", text: "A galaxy holds more stars than anyone can count, and the Sun is one of them. The daylight around you left it about 8 minutes and 19 seconds ago.", bridge: "Then a shadow crosses", picture: "sun", tag: "Filmed by NASA / SDO, April 2016", labels: [[0.8, 0.52, "A flare<br>an explosion on the surface"]] },
  { id: "transit", scale: "1.4 million km", title: "A little darker, and we know", text: "A distant star dims slightly when a planet passes in front of it. If the planet is a tenth as wide as the star, 1% of the light is gone. From that small change we learn about planets that nobody can see.", bridge: "What the shadow is", picture: "transit", tag: "ai", labels: [[0.624, 0.431, "A planet passing"]] },
  { id: "night", scale: "12,700 km", title: "A map made of light", text: "At night, the places where people live light up. Coasts and rivers can be traced by the towns along them.", bridge: "The Earth turns, the clouds turn", picture: "earth-night", tag: "Made from NASA satellite images", labels: [[0.5904, 0.344, "New York"], [0.62, 0.196, "Aurora"]] },
  { id: "storm", scale: "1,000 km", title: "Into the eye of a hurricane", text: "One line on a map cannot show where a storm will go. Some AI forecasts now work out more than 50 possible futures at once and show how far apart they lie.", bridge: "Through the clouds, down to the sea", picture: "storm", tag: "ai", labels: [[0.71, 0.4, "The eye"]] },
  { id: "tide", scale: "Tens of metres", title: "A wave that makes its own light", text: "Tiny living things make this blue. When the water shakes them, a chemical reaction inside their cell gives off light.", bridge: "Into the water", picture: "tide", tag: "ai", labels: [[0.62, 0.36, "It glows where it moves"]] },
  { id: "whale", scale: "16 m", title: "Where light ends, sound begins", text: "Sunlight does not reach the deep sea. Sperm whales talk to each other in short rows of clicks. In 8,719 recorded rows, researchers found rules for how the clicks are put together.", bridge: "Down to the sea floor", picture: "whale", tag: "ai", labels: [[0.3, 0.42, "The head makes the sound"], [0.685, 0.475, "The eye"]] },
  { id: "seabed", scale: "The sea floor", title: "Another row of flashes", text: "Below the whales lie the cables. More than 99% of the data that countries send each other goes through them, as flashes of light.", bridge: "Into the cable", tag: "drawn" },
  { id: "cable", scale: "As thin as a hair", title: "A ride inside the cable", text: "The cable holds threads of glass as thin as a hair. Photos, messages and names cross the ocean as flashes and come ashore near a city.", bridge: "Ashore, and into the city", tag: "drawn" },
  { id: "train", scale: "1 m", title: "On a train at night", text: "The light from the sea mixes with the lights of the city: signals, signs, somebody’s screen. It runs along the window, and one pair of eyes catches it.", bridge: "Behind the blink", picture: "train", tag: "ai", labels: [[0.588, 0.303, "Where light gets in"]] },
  { id: "eye", scale: "1 cm", title: "The way in", text: "The black hole in the middle is the pupil. It opens and closes to let in more light or less. Light from space comes in here too.", bridge: "Through the pupil, to light itself", picture: "eye", tag: "ai", labels: [[0.697, 0.457, "Pupil"], [0.83, 0.62, "Iris"]] },
  { id: "wave", scale: "0.0006 mm", title: "Light is a wave", text: "Red light has waves about 0.0006 mm long. Where two of them meet, some places turn brighter and others go dark.", bridge: "To a film thinner than the wave", tag: "drawn" },
  { id: "film", scale: "0.0001 mm", title: "The smallest place of all", text: "A film 122 nanometres thick is thinner than a wave of light, and still it changes the colour. Light also comes in single grains. In one experiment, people could notice just one of them.", bridge: "From a round film to a round eye", picture: "film", tag: "ai", labels: [[0.8, 0.3, "The colour depends on the thickness"]] },
  { id: "fly", scale: "1 mm", title: "Light becomes a signal", text: "Thin membranes inside the eye catch the light and turn it into nerve signals. Even in the brain of a fruit fly, 139,255 nerve cells are joined together.", bridge: "A signal reaches your hand", picture: "fly", tag: "ai", labels: [[0.586, 0.3, "Compound eye"]] },
  { id: "phone", scale: "15 cm", title: "The screen knows your name", text: "“Your data was leaked.” A message with your name in it can still be fake. Leave the link alone, and open the app you always use.", bridge: "The day you typed your name", picture: "phone", tag: "ai", labels: [[0.7, 0.5, "A new message"]] },
  { id: "form", scale: "30 cm", title: "How much did you hand over?", text: "To receive a link to a video, an e-mail address is enough. This form had six fields.", bridge: "A finger touches, a card touches", picture: "form", tag: "An invented example. Picture made with AI", labels: [[0.735, 0.5, "What was typed in"]] },
  { id: "gate", scale: "1 m", title: "Who could still look?", text: "A new person took over at 13:00. The old access was removed at 13:04. For four minutes the plan and the record did not match, and the data stayed open.", bridge: "From hand to hand", picture: "gate", tag: "An invented example. Picture made with AI", labels: [[0.815, 0.74, "Entry card"], [0.905, 0.925, "Reader"]] },
  { id: "desk", scale: "3 m", title: "Paper leaks, too", text: "An envelope given to the wrong person needs no hacker, and no password protects it.", bridge: "Stripes of light become a crossing", picture: "desk", tag: "ai", labels: [[0.6, 0.66, "The envelope"]] },
  { id: "cross", scale: "100 m", title: "How many people is one leak?", text: `The next scenes are about ${LEAKS.length} data leaks from all over the world. Half of them hold more than ${rounded(middle)} accounts each. That is as many as the people of a large city.`, bridge: "Each one becomes a grain", picture: "cross", tag: "ai", labels: [[0.735, 0.385, "One person"]] },
  { id: "grain", scale: `${count(accountsPerGrain)} accounts`, title: "One grain of gold", text: `From here on, one grain of gold stands for ${count(accountsPerGrain)} accounts that leaked.`, bridge: "Grain by grain", tag: "drawn" },
  { id: "leak", scale: `${big(TOTAL)} accounts`, title: "Nine billion, spilled", text: `The ${LEAKS.length} leaks hold ${big(TOTAL)} accounts together. The same person can be in there many times.`, bridge: "Sorted by year", picture: "leak-0", tag: "Data: Have I Been Pwned" },
  { id: "years", scale: `${YEARS.length} years`, title: "One year, two billion", text: `2019 alone holds ${big(sum(ofYear(2019)))} accounts. A few very large leaks are enough to change the picture of a year.`, bridge: "The grains rise into the sky", picture: "leak-1", tag: "Data: Have I Been Pwned" },
  { id: "aurora", scale: "Hundreds of km", title: "Light returns to the sky", text: "Light can be a record, a signal or a view. The green in this sky comes from oxygen, roughly 100 to 200 km up.", bridge: "Out through the top of the sky", picture: "aurora", tag: "ai", labels: [[0.62, 0.3, "Green light from oxygen"]] },
  { id: "earth", scale: "12,700 km", title: "While it turns once", text: "The Earth needs one day to turn once. In that time, authorities in Europe receive 443 reports of data breaches on average, which is one about every three minutes.", bridge: "The night side of the Earth", picture: "earth", tag: "Film by NASA, made from satellite data" },
  { id: "hole", scale: "55 million light-years", title: "A picture of something dark", text: "Nothing gets out of a black hole, not even light. Telescopes around the world collected the light around it, and a shape appeared. Collecting numbers about something that nobody saw is a little like that.", bridge: "Two rings meet", picture: "hole", tag: "ai", labels: [[0.669, 0.48, "Nothing gets out of here"]] },
  { id: "return", scale: "4.4 billion light-years", title: "Back where it started", text: "It is the same ring of light. The universe, one pair of eyes and nine billion accounts were all on its way.", picture: "ring", tag: "ai" },
  { id: "end", title: "The light of this screen has just reached your eyes." },
];

export const tagText = (tag: string) => (tag === "ai" ? "Picture made with generative AI" : tag === "drawn" ? "Calculated and drawn by this page" : tag);

export const SOURCES: [string, string, string][] = [
  ["The ring of light", "ESA, 2025: Euclid discovers a stunning Einstein ring", "https://www.esa.int/Science_Exploration/Space_Science/Euclid/Euclid_discovers_a_stunning_Einstein_ring"],
  ["A planet in front of its star", "Las Cumbres Observatory: Transit method", "https://lco.global/spacebook/exoplanets/transit-method/"],
  ["More than 50 futures of a storm", "Google DeepMind, 2024: GenCast", "https://deepmind.google/blog/gencast-predicts-weather-and-the-risks-of-extreme-conditions-with-sota-accuracy/"],
  ["The glowing wave", "Latz Laboratory, Scripps Institution of Oceanography", "https://latzlab.ucsd.edu/bioluminescence/dinoflagellates-and-red-tides/dinoflagellate-bioluminescence/"],
  ["The clicks of sperm whales", "Sharma and others, 2024, Nature Communications", "https://www.nature.com/articles/s41467-024-47221-8"],
  ["Data in submarine cables", "International Telecommunication Union, 2024", "https://www.itu.int/en/mediacentre/Pages/PR-2024-11-29-advisory-body-submarine-cable-resilience.aspx"],
  ["Colours of a thin film", "OpenStax University Physics, volume 3", "https://openstax.org/books/university-physics-volume-3/pages/3-4-interference-in-thin-films"],
  ["Noticing one grain of light", "Tinsley and others, 2016, Nature Communications", "https://doi.org/10.1038/ncomms12172"],
  ["The brain of a fruit fly", "Dorkenwald and others, 2024, Nature", "https://www.nature.com/articles/s41586-024-07558-y"],
  ["The leaks", "Have I Been Pwned, CC BY 4.0", "https://haveibeenpwned.com/API/v3"],
  ["Green light in the sky", "NASA Science: Auroras", "https://science.nasa.gov/sun/auroras/"],
  ["443 reports a day", "DLA Piper, January 2026: GDPR fines and data breach survey", "https://www.dlapiper.com/en/insights/publications/2026/01/dla-piper-gdpr-fines-and-data-breach-survey-january-2026"],
  ["Distance of the black hole", "European Southern Observatory, 2019", "https://www.eso.org/public/news/eso1907/"],
];
