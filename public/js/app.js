// static/app.js
// Front-end script: loads data from the Express API and renders it in index.html
// const TABLES = [
//  {
//    key: "table",
//    endpoint: "/api/table",
//    containerId: "thing-list",
//    heading: "Things",
//    empty "No things found.",
//    fields: [
//      {column: "category", label: "Category"},
//    ]
//  },
//]

let game = [];
let developer = [];
let console = [];
let subseries = [];
let character = [];
let species = [];

const TABLES = [
  {
    key: "game",
    endpoint: "/api/game",
    containerId: "game-list",
    heading: "Games",
    empty: "No games found.",
    fields: [
      { column: "gameId", label: "Game ID" },
      { column: "gameName", label: "Game Name" },
      { column: "gameRelease", label: "Release Year" },
      { column: "gameDev", label: "Developer" },
      { column: "gameConsole", label: "Console" },
      { column: "canon", label: "Canon?" },
      { column: "timePos", label: "Place in Timeline" },
      { column: "gameRegion", label: "Regions Initially Released" },
      { column: "spinoff", label: "Spinoff?" },
      { column: "Subseries", label: "Subseries" },
    ],
  },

  {
    key: "developer",
    endpoint: "/api/developer",
    containerId: "developer-list",
    heading: "Developers",
    empty: "No developers found.",
    fields: [
      { column: "devId", label: "Developer ID" },
      { column: "devName", label: "Developer Name" },
      { column: "devFound", label: "Year Founded" },
      { column: "devDeath", label: "Year Defunct" },
      { column: "devNotable", label: "Notable Releases" },
    ],
  },

  {
    key: "console",
    endpoint: "/api/console",
    containerId: "console-list",
    heading: "Consoles",
    empty: "No consoles found.",
    fields: [
      { column: "conId", label: "Console ID" },
      { column: "conName", label: "Console Name" },
      { column: "conRelease", label: "Year Released" },
      { column: "conDiscont", label: "Year Discontinued" },
      { column: "conType", label: "Console Type" },
      { column: "conDev", label: "Developer" },
      { column: "conNotab", label: "Notable Games" },
      { column: "conGen", label: "Generation" },
    ],
  },

  {
    key: "subseries",
    endpoint: "/api/subseries",
    containerId: "subseries-list",
    heading: "Subseries",
    empty: "No subseries found.",
    fields: [
      { column: "subId", label: "Subseries ID" },
      { column: "subName", label: "Subseries Name" },
      { column: "firstGame", label: "First Game" },
      { column: "notabGame", label: "Notable Games" },
    ],
  },

  {
    key: "character",
    endpoint: "/api/character",
    containerId: "character-list",
    heading: "Characters",
    empty: "No characters found.",
    fields: [
      { column: "charId", label: "Character ID" },
      { column: "charName", label: "Character Name" },
      { column: "charPlay", label: "Games Playable" },
      { column: "charDebut", label: "Character Debut" },
      { column: "charSpec", label: "Species" },
    ],
  },

  {
    key: "species",
    endpoint: "/api/species",
    containerId: "species-list",
    heading: "Species",
    empty: "No species found.",
    fields: [
      { column: "speId", label: "Species ID" },
      { column: "speName", label: "Species Name" },
      { column: "spePlay", label: "Species Playable" },
      { column: "speDebut", label: "Species Debut" },
      { column: "family", label: "Species Family" },
      { column: "speMember", label: "Notable Members" },
    ],
  },
];

// \
const data = {};
// ---------- Helpers ----------

// Get (or create) a container element by id
function getContainer(id) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("div");
    el.id = id;
    document.body.appendChild(el);
  }
  return el;
}

// Build a card for any record (movie or producer) without assuming exact field names
function createCard(record) {
  const title = record.title || record.name || "Untitled";
  const card = document.createElement("div");
  card.className = "card";

  const details = Object.entries(record)
    .filter(([key]) => !["title", "name"].includes(key))
    .map(
      ([key, value]) =>
        `<p><strong>${escapeHTML(formatLabel(key))}:</strong> ${escapeHTML(
          Array.isArray(value) ? value.join(", ") : value,
        )}</p>`,
    )
    .join("");

  card.innerHTML = `<h3>${escapeHTML(title)}</h3>${details}`;
  return card;
}

// Render a list of records into a container
function renderList(containerId, records, emptyMessage) {
  const container = getContainer(containerId);
  container.innerHTML = "";

  if (!records.length) {
    container.innerHTML = `<p>${escapeHTML(emptyMessage)}</p>`;
    return;
  }

  records.forEach((record) => container.appendChild(createCard(record)));
}

// ---------- Data loading ----------

async function fetchJSON(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Request to ${url} failed (${response.status})`);
  }
  return response.json();
}

async function loadCatalogue() {
  try {
    [game, developer, console, subseries, character, species] =
      await Promise.all([
        fetchJSON("/api/game"),
        fetchJSON("/api/developer"),
        fetchJSON("/api/console"),
        fetchJSON("/api/subseries"),
        fetchJSON("/api/character"),
        fetchJSON("/api/species"),
      ]);

    renderList("game-list", game, "No games found.");
    renderList("developer-list", developer, "No developers found.");
    renderList("console-list", console, "No consoles found.");
    renderList("subseries-list", subseries, "No subseries found.");
    renderList("character-list", character, "No characters found.");
    renderList("species-list", species, "No species found.");
  } catch (error) {
    console.error(error);
    getContainer("game-list").innerHTML =
      "<p>Could not load the catalogue. Is the server running?</p>";
  }
}

// ---------- Search ----------

function setupSearch() {
  const input = document.getElementById("gameName");
  if (!input) return;

  input.addEventListener("input", () => {
    const query = input.value.trim().toLowerCase();

    const filteredGame = game.filter((game) =>
      JSON.stringify(game).toLowerCase().includes(query),
    );
    const filteredDeveloper = developer.filter((developer) =>
      JSON.stringify(developer).toLowerCase().includes(query),
    );
    const filteredConsole = console.filter((console) =>
      JSON.stringify(console).toLowerCase().includes(query),
    );
    const filteredSubseries = subseries.filter((subseries) =>
      JSON.stringify(subseries).toLowerCase().includes(query),
    );
    const filteredCharacter = character.filter((character) =>
      JSON.stringify(character).toLowerCase().includes(query),
    );
    const filteredSpecies = species.filter((species) =>
      JSON.stringify(species).toLowerCase().includes(query),
    );

    renderList("game-list", filteredGame, "No matching games.");
    renderList("developer-list", filteredDeveloper, "No matching developers.");
    renderList("console-list", filteredConsole, "No matching consoles.");
    renderList("subseries-list", filteredSubseries, "No matching subseries.");
    renderList("character-list", filteredCharacter, "No matching characters.");
    renderList("species-list", filteredSpecies, "No matching species.");
  });
}

// ---------- PWA: service worker ----------
// Only registers if you have created static/service-worker.js
function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker
      .register("/static/service-worker.js", { scope: "/static/" })
      .catch((err) => console.warn("Service worker not registered:", err));
  }
}

// ---------- Start ----------

// search solution
document.addEventListener("DOMContentLoaded", () => {
  loadCatalogue();
  setupSearch();
  registerServiceWorker();
});

const gameName = document.getElementById("gameName");
gameName.addEventListener("input", setupSearch);

// const gameName = document.getElementById("gameName");
// const resultsDiv = document.getElementById("results");
// gameName.addEventListener("input", setupSearch);

// async function searchGames() {

//   const query = gameName.value.trim();

//   if (query === "") {
//     resultsDiv.replaceChildren();
//     return;
//   }
//   try (query == "") {
//     const response = await fetch(
//       `/search?q=${encodeURIComponent(query)}`
//     );
//   }
// }

// import button
document.addEventListener("searchBtn", () => {
  loadCatalogue();
  setupSearch();
  registerServiceWorker();
});
