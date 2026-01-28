const url = "https://pokeapi.co/api/v2/pokemon?limit=151";
const container = document.getElementById("PokeContainer");
const stat = document.getElementById("load");
const modal = document.getElementById("modal");
const modalBody = document.getElementById("modalBody");
const closeModalBtn = document.getElementById("closeModal");
const btn = document.getElementById("searchBtn");

async function fetchPokemonList() {
  try {
    const response = await fetch(url);
    const data = await response.json();

    stat.style.display = "none";
    container.innerHTML = "";

    for (const pokemon of data.results) {
      try {
        const res = await fetch(pokemon.url);
        const details = await res.json();

        pokemonCard(
          details.name,
          details.id,
          details.types
        );
      } catch (err) {
        console.error("Failed to load:", pokemon.name);
      }
    }
  } catch {
    stat.textContent = "Failed to load Pokémon";
  }
}


function pokemonCard(name, id, types) {
  const card = document.createElement("div");
  card.className = "card";

  const primaryType = types[0].type.name;

  card.dataset.type = primaryType;

  const typeHTML = types
    .map(t => `<span class="type ${t.type.name}">${t.type.name}</span>`)
    .join("");

  card.innerHTML = `
    <img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png">
    <h3>${name.toUpperCase()}</h3>
    <div class="types">${typeHTML}</div>
  `;

  card.addEventListener("click", () => {
    pokeDetail(name);
  });

  container.appendChild(card);
}

async function pokeDetail(name) {
  try {
    stat.style.display = "block";
    stat.textContent = "Loading Pokémon details...";

    const response = await fetch(
      `https://pokeapi.co/api/v2/pokemon/${name}`
    );

    if (!response.ok) throw new Error();

    const data = await response.json();
    stat.style.display = "none";

    showModal(data);
  } catch {
    stat.textContent = "Pokémon not found!";
  }
}

function showModal(data) {
  const typeHTML = data.types
    .map(t => `<span class="type ${t.type.name}">${t.type.name}</span>`)
    .join("");

  modalBody.innerHTML = `
    <img src="${data.sprites.other['official-artwork'].front_default}">
    <h2 style="padding-bottom: 7px; text-align: center;">${data.name.toUpperCase()}</h2>

    <div style="padding-bottom: 7px;" class="types">
      ${typeHTML}
    </div>

    <p style="padding-bottom: 5px;"><strong>Height:</strong> ${data.height}</p>
    <p style="padding-bottom: 5px;"><strong>Weight:</strong> ${data.weight}</p>

    <p style="padding-bottom: 5px;"><strong>Abilities: </strong>${data.abilities.map(a => a.ability.name).join(", ")}</p><br>

    <h3 style="padding-bottom: 5px;">Stats</h3>
    <ul>
      ${data.stats
        .map(stat => `<li style="padding-bottom: 5px;"><strong>${stat.stat.name}: </strong>${stat.base_stat}</li>`)
        .join("")}
    </ul>
  `;

  modal.style.display = "flex";
  document.body.classList.add("modal-open");
}


closeModalBtn.addEventListener("click", () => {
  modal.style.display = "none";
});

function showSearchedPokemon(details) {
  container.innerHTML = "";

  pokemonCard(
    details.name,
    details.id,
    details.types
  );
}


btn.addEventListener("click", async () => {
  const value = document.getElementById("search").value.trim().toLowerCase();
  if (!value) return;
  
  stat.style.display = "block";
  stat.textContent = "Searching Pokémon...";

  try {
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${value}`);
    if (!response.ok) throw new Error();

    const details = await response.json();
    stat.style.display = "none";

    showSearchedPokemon(details);

  } catch {
    stat.textContent = "Pokémon not found!";
  }

});

fetchPokemonList();
