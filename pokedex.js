const express = require("express");
const path = require("path");
const app = express();

const fetch = (...args) =>
  import("node-fetch").then(({ default: fetch }) => fetch(...args));

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.static(path.join(__dirname, "styles")));

app.get("/", (req, res) => {
  res.render("etusivu", { title: "Pokedex - Etusivu" });
});

app.get("/search", (req, res) => {
  const name = req.query.pokemonName;
  if (name && name.trim() !== "") {
    res.redirect(`/pokemon/${name.toLowerCase().trim()}`);
  } else {
    res.redirect("/");
  }
});

app.get("/sukupolvi/:numero", async (req, res) => {
  const getId = req.params.numero;
  try {
    const response = await fetch(
      `https://pokeapi.co/api/v2/generation/${getId}/`,
    );
    if (!response.ok) throw new Error("Generation not found");

    const data = await response.json();
    res.render("sukupolvi", {
      title: `Sukupolvi ${getId}`,
      pokemonit: data.pokemon_species,
      getId: getId,
    });
  } catch (err) {
    res.status(404).send("Sukupolvea ei löytynyt.");
  }
});

app.get("/pokemon/:nimi", async (req, res) => {
  const nimi = req.params.nimi.toLowerCase();
  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${nimi}/`);
    if (!response.ok) throw new Error("Pokemon not found");

    const data = await response.json();
    res.render("pokemon", {
      title: data.name,
      p: data,
    });
  } catch (err) {
    res.status(404).send(`Pokemonia "${nimi}" ei löytynyt.`);
  }
});

app.use((req, res) => {
  res.status(404).send("Sivua ei löytynyt.");
});

app.listen(3000, () => {
  console.log("Palvelin käynnissä: http://localhost:3000");
});
