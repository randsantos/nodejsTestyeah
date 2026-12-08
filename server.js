const express = require("express");
const fs = require("fs");
const path = require("path");

// modules - purpose
// express - manages
// fs- reads
// path - yeah
// constant is short for something

const app = express();
const PORT = 3000;

// Database
const jsonFile = path.join(__dirname, "games.json");

const database = JSON.parse(fs.readFileSync(jsonFile, "utf8"));

// Build paths to assets
app.use("/public", express.static(path.join(__dirname, "public")));
app.use("/public/css", express.static(path.join(__dirname, "css")));
app.use("/public/baselogo.png", express.static(path.join(__dirname, "public")));
app.use("/public/js", express.static(path.join(__dirname, "js")));

// Display homepage
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// games
app.get("/api/game", (req, res) => {
  res.json(database.game);
});

// devs
app.get("/api/developer", (req, res) => {
  res.json(database.developer);
});

// console
app.get("/api/console", (req, res) => {
  res.json(database.console);
});

// subseries
app.get("/api/subseries", (req, res) => {
  res.json(database.subseries);
});

// character
app.get("/api/character", (req, res) => {
  res.json(database.character);
});

// species
app.get("/api/species", (req, res) => {
  res.json(database.species);
});

// all
app.get("/api/catalogue", (req, res) => {
  res.json(database);
});

// bind all
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "js", "index.html"));
});

// Test file relationship
//const fs = require("fs");

//try {
//  const rawData = fs.readFileSync("./data.json", "utf8");
//  const jsonData = JSON.parse(rawdata);
//  console.log("Success! Data read:", jsonData);
//} catch (err) {
//  console.error("Failed to read json. Error message:", err.message);
//}

// js;
// app.get("public/static/service-worker.js", (req, res) =>; {res.sendFile(path.join(__dirname, "public", "static", "service-worker.js"));});
// Start server
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
