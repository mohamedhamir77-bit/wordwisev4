// WORDWISE VERSION 4 COMPLETE
// Dictionary and Thesaurus keys are already included.

const MW_DICTIONARY_KEY = "89f7895d-0edd-4083-a6a0-fa640a67364f";
const MW_THESAURUS_KEY = "df2c5e4e-ed5c-4999-bcc4-bccaf846328c";

const $ = id => document.getElementById(id);

const wordInput = $("wordInput");
const searchBtn = $("searchBtn");
const statusText = $("status");
const resultCard = $("resultCard");
const wordTitle = $("wordTitle");
const pronunciation = $("pronunciation");
const partOfSpeech = $("partOfSpeech");
const definition = $("definition");
const otherMeanings = $("otherMeanings");
const simpleExplain = $("simpleExplain");
const synonymsBox = $("synonyms");
const antonymsBox = $("antonyms");
const relatedWordsBox = $("relatedWords");
const originBox = $("origin");
const audioBtn = $("audioBtn");
const sentenceInput = $("sentenceInput");
const addSentenceBtn = $("addSentenceBtn");
const sentenceList = $("sentenceList");
const notes = $("notes");
const favourite = $("favourite");
const saveBtn = $("saveBtn");
const filterInput = $("filterInput");
const lettersBox = $("letters");
const savedWords = $("savedWords");
const count = $("count");

let currentWord = null;
let activeLetter = "All";

const ROOT_LIBRARY = [
  { match: ["bene", "ben"], meaning: "good or well", examples: ["benefit", "beneficial", "benediction", "benign", "benevolent"], explanation: "Words with bene/ben often have something to do with goodness, help, or kindness." },
  { match: ["bio"], meaning: "life", examples: ["biology", "biography", "biodegradable", "biosphere"], explanation: "Bio means life, so biology is the study of life." },
  { match: ["photo"], meaning: "light", examples: ["photograph", "photosynthesis", "photocopy"], explanation: "Photo means light." },
  { match: ["tele"], meaning: "far away", examples: ["telephone", "television", "telescope"], explanation: "Tele means far away or over a distance." },
  { match: ["micro"], meaning: "small", examples: ["microscope", "microbe", "microphone"], explanation: "Micro means small." },
  { match: ["scope"], meaning: "to look or see", examples: ["telescope", "microscope", "periscope"], explanation: "Scope is connected with looking or seeing." },
  { match: ["geo"], meaning: "earth", examples: ["geography", "geology", "geometry"], explanation: "Geo means earth." },
  { match: ["graph", "gram"], meaning: "writing or recording", examples: ["photograph", "autograph", "paragraph", "telegram"], explanation: "Graph/gram often means writing, drawing or recording." },
  { match: ["auto"], meaning: "self", examples: ["autograph", "automatic", "autobiography"], explanation: "Auto means self." },
  { match: ["aqua"], meaning: "water", examples: ["aquarium", "aquatic", "aqueduct"], explanation: "Aqua means water." },
  { match: ["dict"], meaning: "say or speak", examples: ["dictionary", "predict", "dictate", "contradict"], explanation: "Dict is connected with speaking or saying." },
  { match: ["scrib", "script"], meaning: "write", examples: ["describe", "prescription", "manuscript", "inscription"], explanation: "Scrib/script means write." },
  { match: ["port"], meaning: "carry", examples: ["transport", "import", "export", "portable"], explanation: "Port means carry." },
  { match: ["spect"], meaning: "look or see", examples: ["inspect", "respect", "spectator", "spectacle"], explanation: "Spect means look or see." }
];

const SPECIAL_ORIGINS = {
  benevolent: {
    language: "Latin",
    parts: [{ part: "bene", meaning: "well or good" }, { part: "volens", meaning: "wishing or wanting" }],
    literal: "wishing good",
    child: "A benevolent person wants good things for other people and acts kindly towards them.",
    family: ["benefit", "beneficial", "benediction", "benign"]
  },
  biology: {
    language: "Greek",
    parts: [{ part: "bio", meaning: "life" }, { part: "logy", meaning: "study of" }],
    literal: "the study of life",
    child: "Biology is the subject where you learn about living things.",
    family: ["biography", "biodegradable", "biosphere"]
  },
  photosynthesis: {
    language: "Greek",
    parts: [{ part: "photo", meaning: "light" }, { part: "synthesis", meaning: "putting together" }],
    literal: "putting together using light",
    child: "Photosynthesis is how plants use light to make their own food.",
    family: ["photograph", "photocopy", "synthesise"]
  },
  dictionary: {
    language: "Latin",
    parts: [{ part: "dict", meaning: "say or speak" }, { part: "ary", meaning: "connected with" }],
    literal: "something connected with words that are said or used",
    child: "A dictionary explains what words mean and how they are used.",
    family: ["dictate", "predict", "contradict", "diction"]
  }
};

function getSaved() {
  return JSON.parse(localStorage.getItem("wordwiseWordsV4") || localStorage.getItem("wordwiseWordsV3") || "[]");
}

function setSaved(words) {
  localStorage.setItem("wordwiseWordsV4", JSON.stringify(words));
}

function clean(word) {
  return word.trim().toLowerCase();
}

function cap(word) {
  return word ? word.charAt(0).toUpperCase() + word.slice(1) : "";
}

function showStatus(message) {
  statusText.textContent = message;
}

async function searchWord() {
  const word = clean(wordInput.value);
  if (!word) return showStatus("Please enter a word first.");

  resultCard.classList.add("hidden");
  showStatus("Searching...");

  try {
    const [dictData, thesData, relatedData, rawOrigin] = await Promise.all([
      fetchDictionary(word),
      fetchThesaurus(word),
      fetchRelatedWords(word),
      fetchOrigin(word)
    ]);

    const parsed = parseDictionary(dictData, word);
    const thesaurus = parseThesaurus(thesData);
    const originData = makeOriginExplanation(parsed.word, rawOrigin);

    currentWord = {
      word: parsed.word,
      partOfSpeech: parsed.partOfSpeech,
      definition: parsed.definition,
      shortDefinitions: parsed.shortDefinitions,
      pronunciation: parsed.pronunciation,
      audioUrl: parsed.audioUrl,
      synonyms: thesaurus.synonyms,
      antonyms: thesaurus.antonyms,
      relatedWords: relatedData,
      origin: originData,
      simple: makeSimpleExplanation(parsed.word, parsed.definition, thesaurus.synonyms),
      sentences: [],
      notes: "",
      favourite: false,
      savedAt: new Date().toISOString()
    };

    renderCurrentWord();
    showStatus("");
  } catch (err) {
    console.error(err);
    showStatus("Sorry, I could not find a strong result. Check spelling or try another word.");
  }
}

async function fetchDictionary(word) {
  const url = `https://www.dictionaryapi.com/api/v3/references/collegiate/json/${encodeURIComponent(word)}?key=${MW_DICTIONARY_KEY}`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Dictionary lookup failed");
  return response.json();
}

async function fetchThesaurus(word) {
  const url = `https://www.dictionaryapi.com/api/v3/references/thesaurus/json/${encodeURIComponent(word)}?key=${MW_THESAURUS_KEY}`;
  const response = await fetch(url);
  if (!response.ok) return [];
  return response.json();
}

async function fetchRelatedWords(word) {
  try {
    const url = `https://api.datamuse.com/words?ml=${encodeURIComponent(word)}&max=12`;
    const response = await fetch(url);
    if (!response.ok) return [];
    const data = await response.json();
    return data.map(x => x.word).filter(Boolean).slice(0, 12);
  } catch {
    return [];
  }
}

async function fetchOrigin(word) {
  try {
    const url = `https://en.wiktionary.org/w/api.php?action=parse&page=${encodeURIComponent(word)}&prop=wikitext&format=json&origin=*`;
    const response = await fetch(url);
    if (!response.ok) return "";
    const data = await response.json();
    const text = data?.parse?.wikitext?.["*"] || "";
    const match = text.match(/={3,4}Etymology[^=]*={3,4}([\s\S]*?)(\n={3,4}[^=]+={3,4}|\n==[^=]+==|$)/i);
    if (!match) return "";
    return cleanWiktionaryText(match[1]);
  } catch {
    return "";
  }
}

function cleanWiktionaryText(text) {
  return text
    .replace(/\{\{[^}]+\}\}/g, "")
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/'''/g, "")
    .replace(/''/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\n+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parseDictionary(data, searchedWord) {
  const entry = data.find(item => typeof item === "object" && item.meta);
  if (!entry) throw new Error("No dictionary entry");

  const word = entry.hwi?.hw?.replaceAll("*", "") || searchedWord;
  const part = entry.fl || "Not listed";
  const shortDefinitions = entry.shortdef || [];
  const def = shortDefinitions[0] || "No simple definition found.";
  const prs = entry.hwi?.prs?.[0];
  const pron = prs?.mw ? `/${prs.mw}/` : "";

  let audioUrl = "";
  const audio = prs?.sound?.audio;
  if (audio) {
    let subdir = audio.charAt(0);
    if (audio.startsWith("bix")) subdir = "bix";
    if (audio.startsWith("gg")) subdir = "gg";
    if (/^[0-9_]/.test(audio)) subdir = "number";
    audioUrl = `https://media.merriam-webster.com/audio/prons/en/us/mp3/${subdir}/${audio}.mp3`;
  }

  return { word, partOfSpeech: part, definition: def, shortDefinitions, pronunciation: pron, audioUrl };
}

function parseThesaurus(data) {
  const entry = data.find(item => typeof item === "object" && item.meta);
  if (!entry) return { synonyms: [], antonyms: [] };

  const synonyms = [...new Set((entry.meta?.syns || []).flat())].slice(0, 14);
  const antonyms = [...new Set((entry.meta?.ants || []).flat())].slice(0, 14);
  return { synonyms, antonyms };
}

function makeSimpleExplanation(word, def, syns) {
  const simpleSyns = syns && syns.length ? ` Similar words include: ${syns.slice(0, 4).join(", ")}.` : "";
  return `${cap(word)} means: ${def}.${simpleSyns} Try writing your own sentence below to make sure you understand it.`;
}

function makeOriginExplanation(word, rawOrigin) {
  const lower = clean(word);

  if (SPECIAL_ORIGINS[lower]) return { type: "special", ...SPECIAL_ORIGINS[lower] };

  const matched = ROOT_LIBRARY.find(root => root.match.some(piece => lower.includes(piece)));

  if (matched) {
    return {
      type: "root",
      language: "Root clue",
      parts: [{ part: matched.match[0], meaning: matched.meaning }],
      literal: matched.explanation,
      child: `This word appears to contain the root "${matched.match[0]}", which means "${matched.meaning}".`,
      family: matched.examples,
      raw: rawOrigin
    };
  }

  return {
    type: "general",
    language: "Origin",
    parts: [],
    literal: "",
    child: rawOrigin && rawOrigin.length > 20 ? simplifyRawOrigin(rawOrigin) : "A clear child-friendly origin was not found for this word yet.",
    family: []
  };
}

function simplifyRawOrigin(raw) {
  let text = raw.replace(/^From\s*,?\s*/i, "This word comes from ");
  if (text.length > 260) text = text.slice(0, 260).trim() + "...";
  return text;
}

function renderCurrentWord() {
  wordTitle.textContent = cap(currentWord.word);
  pronunciation.textContent = currentWord.pronunciation || "";
  partOfSpeech.textContent = currentWord.partOfSpeech;
  definition.textContent = currentWord.definition;

  otherMeanings.innerHTML = currentWord.shortDefinitions.length > 1
    ? `<strong>Other meanings:</strong> ${currentWord.shortDefinitions.slice(1, 4).map(escapeHTML).join("; ")}`
    : "";

  simpleExplain.textContent = currentWord.simple || "";
  synonymsBox.innerHTML = chips(currentWord.synonyms, "syn", "No synonyms found");
  antonymsBox.innerHTML = chips(currentWord.antonyms, "ant", "No antonyms found");
  relatedWordsBox.innerHTML = chips(currentWord.relatedWords, "related", "No related words found");
  originBox.innerHTML = renderOrigin(currentWord.origin, currentWord.word);

  notes.value = currentWord.notes || "";
  favourite.checked = !!currentWord.favourite;

  renderSentences();

  if (currentWord.audioUrl) audioBtn.classList.remove("hidden");
  else audioBtn.classList.add("hidden");

  resultCard.classList.remove("hidden");
}

function renderOrigin(origin, word) {
  if (!origin) return "Origin not found yet.";

  const partsHTML = origin.parts && origin.parts.length
    ? `<p><strong>Build the word:</strong></p><ul>${origin.parts.map(p => `<li><strong>${escapeHTML(p.part)}</strong> = ${escapeHTML(p.meaning)}</li>`).join("")}</ul>`
    : "";

  const familyHTML = origin.family && origin.family.length
    ? `<p><strong>Word family:</strong><br>${origin.family.map(w => `<span class="chip related">${escapeHTML(w)}</span>`).join(" ")}</p>`
    : "";

  return `
    <p><strong>${escapeHTML(cap(word))}</strong></p>
    <p><strong>Origin:</strong> ${escapeHTML(origin.language || "Not found")}</p>
    ${partsHTML}
    ${origin.literal ? `<p><strong>Literal idea:</strong> ${escapeHTML(origin.literal)}</p>` : ""}
    <p><strong>Easy meaning:</strong> ${escapeHTML(origin.child || "")}</p>
    ${familyHTML}
  `;
}

function chips(items, cls, emptyText) {
  return items && items.length
    ? items.map(w => `<span class="chip ${cls}">${escapeHTML(w)}</span>`).join("")
    : `<span class="chip">${emptyText}</span>`;
}

function renderSentences() {
  sentenceList.innerHTML = currentWord.sentences.length
    ? currentWord.sentences.map((s, i) => `<li>${escapeHTML(s)} <button onclick="removeSentence(${i})">Remove</button></li>`).join("")
    : `<li>No sentences added yet.</li>`;
}

function addSentence() {
  if (!currentWord) return;
  const sentence = sentenceInput.value.trim();
  if (!sentence) return;
  currentWord.sentences.push(sentence);
  sentenceInput.value = "";
  renderSentences();
}

function removeSentence(index) {
  currentWord.sentences.splice(index, 1);
  renderSentences();
}

function saveWord() {
  if (!currentWord) return;

  currentWord.notes = notes.value.trim();
  currentWord.favourite = favourite.checked;
  currentWord.savedAt = new Date().toISOString();

  const words = getSaved();
  const index = words.findIndex(w => w.word.toLowerCase() === currentWord.word.toLowerCase());

  if (index >= 0) words[index] = currentWord;
  else words.push(currentWord);

  setSaved(words);
  renderSaved();
  showStatus(`${cap(currentWord.word)} saved.`);
}

function renderSaved() {
  const all = getSaved().sort((a, b) => a.word.localeCompare(b.word));
  const filter = filterInput.value.trim().toLowerCase();

  const filtered = all.filter(item => {
    const matchesText =
      item.word.toLowerCase().includes(filter) ||
      item.definition.toLowerCase().includes(filter) ||
      (item.notes || "").toLowerCase().includes(filter);
    const matchesLetter = activeLetter === "All" || item.word.toUpperCase().startsWith(activeLetter);
    return matchesText && matchesLetter;
  });

  count.textContent = `${all.length} word${all.length === 1 ? "" : "s"}`;

  savedWords.innerHTML = filtered.length ? filtered.map(item => `
    <li class="word-item">
      <h3>${item.favourite ? "⭐ " : ""}${cap(item.word)}</h3>
      <p>${escapeHTML(item.definition)}</p>
      ${item.sentences?.length ? `<p><strong>My sentence:</strong> ${escapeHTML(item.sentences[0])}</p>` : ""}
      <div class="actions">
        <button onclick="openSaved('${escapeQuotes(item.word)}')">Open</button>
        <button onclick="deleteSaved('${escapeQuotes(item.word)}')">Delete</button>
      </div>
    </li>
  `).join("") : `<li class="word-item">No saved words yet.</li>`;
}

function openSaved(word) {
  const item = getSaved().find(w => w.word.toLowerCase() === word.toLowerCase());
  if (!item) return;
  currentWord = item;
  renderCurrentWord();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function deleteSaved(word) {
  setSaved(getSaved().filter(w => w.word.toLowerCase() !== word.toLowerCase()));
  renderSaved();
}

function buildLetters() {
  const letters = ["All", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
  lettersBox.innerHTML = letters.map(l => `<button class="${l === activeLetter ? "active" : ""}" onclick="setLetter('${l}')">${l}</button>`).join("");
}

function setLetter(letter) {
  activeLetter = letter;
  buildLetters();
  renderSaved();
}

function escapeQuotes(text) {
  return String(text).replace(/'/g, "\\'");
}

function escapeHTML(text) {
  return String(text).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

audioBtn.addEventListener("click", () => {
  if (currentWord?.audioUrl) new Audio(currentWord.audioUrl).play();
});

searchBtn.addEventListener("click", searchWord);
wordInput.addEventListener("keydown", e => {
  if (e.key === "Enter") searchWord();
});
addSentenceBtn.addEventListener("click", addSentence);
saveBtn.addEventListener("click", saveWord);
filterInput.addEventListener("input", renderSaved);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("service-worker.js");
}

buildLetters();
renderSaved();
