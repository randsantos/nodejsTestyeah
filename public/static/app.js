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
      { column: "name", label: "Game Name" },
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

function escapeHTML(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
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

  //records.forEach((record) => container.appendChild(createCard(record)));
  records.forEach((record) => {
    const card = createCard(record);
    console.log("Card created:", card);
    container.appendChild(card);
  });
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

//js;
function matchesField(record, field, query) {
  if (field === "all") {
    return JSON.stringify(record).toLowerCase().includes(query);
  }
  return Object.entries(record).some(
    ([key, value]) =>
      key.toLowerCase().includes(field) &&
      String(Array.isArray(value) ? value.join(" ") : value)
        .toLowerCase()
        .includes(query),
  );
}
// That's what's missing! matchesField!
function setupSearch() {
  const input = document.getElementById("search");
  const searchBy = document.getElementById("searchby");
  // search is just in the box, searchby refers to the values.
  const searchBtn = document.getElementById("searchBtn");
  if (!input) return;

  function runSearch() {
    const query = input.value.trim().toLowerCase();
    const field = searchBy ? searchBy.value : "all";

    const filteredGame = game.filter((g) => matchesField(g, field, query));
    const filteredDeveloper = developer.filter((d) =>
      matchesField(d, field, query),
    );
    const filteredConsole = console.filter((cn) =>
      matchesField(cn, field, query),
    );
    const filteredSubseries = subseries.filter((sb) =>
      matchesField(subseries, field, query),
    );
    const filteredCharacter = character.filter((ch) =>
      matchesField(character, field, query),
    );
    const filteredSpecies = species.filter((sp) =>
      matchesField(sp, field, query),
    );

    renderList("game-list", filteredGame, "No matching games.");
    renderList("developer-list", filteredDeveloper, "No matching developers.");
    renderList("console-list", filteredConsole, "No matching consoles.");
    renderList("subseries-list", filteredSubseries, "No matching subseries.");
    renderList("character-list", filteredCharacter, "No matching characters.");
    renderList("species-list", filteredSpecies, "No matching species.");
  }

  // Click the button, or press Enter in the box
  if (searchBtn) searchBtn.addEventListener("click", runSearch);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") runSearch();
  });

  // Optional: also filter live while typing / changing the dropdown
  input.addEventListener("input", runSearch);
  if (searchBy) searchBy.addEventListener("change", runSearch);
}
// ---------- PWA: service worker ----------
// Only registers if you have created static/service-worker.js

function registerServiceWorker() {
  if ("serviceWorker" in navigator) {
    // navigator.serviceWorker
    //   .register("/static/service-worker.js", { scope: "/static/" })
    //   .catch((err) => console.warn("Service worker not registered:", err));

    navigator.serviceWorker
      .register("/static/service-worker.js")
      .then((registration) => {
        console.log("Service worker registered:", registration);
      })
      .catch((err) => {
        console.warn("Service worker is not registered", err);
      });
  }
}

// ---------- Start ----------

// search solution
document.addEventListener("DOMContentLoaded", () => {
  loadCatalogue();
  setupSearch();
  registerServiceWorker();
});

// const name = document.getElementById("name");
// name.addEventListener("input", setupSearch);

// // import button
// document.addEventListener("searchBtn", () => {
//   loadCatalogue();
//   setupSearch();
//   registerServiceWorker();
// });
