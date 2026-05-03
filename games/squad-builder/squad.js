let allCharacters = [];
let activeFilters = new Set();
let currentRoster = [];
let squad = [null, null, null, null, null]; // Squad limit of 5 members

document.addEventListener("DOMContentLoaded", () => {
    // 1. Load Character Database
    fetch('../../characters.json')
        .then(res => res.json())
        .then(data => {
            allCharacters = data;
            currentRoster = [...allCharacters];
            generateFilters();
            renderRoster();
            renderSquadSlots();
        })
        .catch(err => console.error("Error loading characters", err));

    // 2. Setup Controls
    document.getElementById("clear-btn").addEventListener("click", () => {
        squad = [null, null, null, null, null];
        renderSquadSlots();
        renderRoster();
    });
});

// Generate Filters from Database
function generateFilters() {
    const filterGroup = document.getElementById("filter-group");
    const categories = new Set();
    allCharacters.forEach(c => c.categories.forEach(cat => categories.add(cat)));

    categories.forEach(cat => {
        const label = document.createElement("label");
        label.innerHTML = `<input type="checkbox" value="${cat}" onchange="toggleFilter('${cat}')"> ${cat.toUpperCase()}`;
        filterGroup.appendChild(label);
    });
}

function toggleFilter(cat) {
    if (activeFilters.has(cat)) {
        activeFilters.delete(cat);
    } else {
        activeFilters.add(cat);
    }

    if (activeFilters.size === 0) {
        currentRoster = [...allCharacters];
    } else {
        currentRoster = allCharacters.filter(char => 
            char.categories.some(cat => activeFilters.has(cat))
        );
    }
    renderRoster();
}

// Render available characters on the board
function renderRoster() {
    const rosterDiv = document.getElementById("character-roster");
    rosterDiv.innerHTML = "";

    currentRoster.forEach(char => {
        const isAlreadyInSquad = squad.includes(char.name);

        const card = document.createElement("div");
        card.classList.add("char-card");
        if (isAlreadyInSquad) card.classList.add("selected");

        card.innerHTML = `
            <h3>${char.name}</h3>
            <small>${char.categories.join(', ')}</small>
        `;

        // Click to add character to the squad
        card.addEventListener("click", () => {
            if (!isAlreadyInSquad) {
                addToSquad(char.name);
            }
        });

        rosterDiv.appendChild(card);
    });
}

// Add character to the first empty slot
function addToSquad(name) {
    const firstEmptyIndex = squad.findIndex(s => s === null);
    if (firstEmptyIndex !== -1) {
        squad[firstEmptyIndex] = name;
        renderSquadSlots();
        renderRoster();
    } else {
        alert("Your squad is full! (Limit: 5)");
    }
}

// Display selected squad members
function renderSquadSlots() {
    const squadDiv = document.getElementById("squad-slots");
    squadDiv.innerHTML = "";

    document.getElementById("selected-count").textContent = squad.filter(s => s !== null).length;

    squad.forEach((member, index) => {
        const slot = document.createElement("div");
        slot.classList.add("slot");

        if (member) {
            slot.classList.add("filled");
            slot.innerHTML = `
                <h4>${member}</h4>
                <button class="slot-remove-btn" onclick="removeFromSquad(${index})">Remove</button>
            `;
        } else {
            slot.innerHTML = `<p>Slot ${index + 1} Empty</p>`;
        }

        squadDiv.appendChild(slot);
    });
}

function removeFromSquad(index) {
    squad[index] = null;
    renderSquadSlots();
    renderRoster();
}