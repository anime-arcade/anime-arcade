let allCharacters = [];
let gamePool = [];
let currentIndex = 0;

// Stats tracking variables
let stats = {
    totalReviewed: 0,
    passes: 0,
    smashes: 0
};

let favorites = [];

document.addEventListener("DOMContentLoaded", () => {
    // 1. Fetch character lists
    fetch('../../characters.json')
        .then(res => res.json())
        .then(data => {
            allCharacters = data;
            restartGameSession();
        })
        .catch(err => console.error("Error loading characters database.", err));

    // 2. Button event listeners
    document.getElementById("pass-btn").addEventListener("click", () => handleChoice("pass"));
    document.getElementById("smash-btn").addEventListener("click", () => handleChoice("smash"));
    document.getElementById("reset-session-btn").addEventListener("click", restartGameSession);
});

// Shuffle Array helper
function shuffleArray(array) {
    let currentIndex = array.length, temporaryValue, randomIndex;

    while (0 !== currentIndex) {
        randomIndex = Math.floor(Math.random() * currentIndex);
        currentIndex -= 1;
        temporaryValue = array[currentIndex];
        array[currentIndex] = array[randomIndex];
        array[randomIndex] = temporaryValue;
    }
    return array;
}

function restartGameSession() {
    gamePool = shuffleArray([...allCharacters]);
    currentIndex = 0;
    stats = { totalReviewed: 0, passes: 0, smashes: 0 };
    favorites = [];
    
    updateUIStats();
    renderFavorites();
    showCard();
}

function showCard() {
    if (currentIndex >= gamePool.length) {
        document.getElementById("char-name").textContent = "All Out!";
        document.getElementById("char-category").textContent = "Deck fully cleared.";
        document.getElementById("pass-btn").disabled = true;
        document.getElementById("smash-btn").disabled = true;
        return;
    }

    const currentCharacter = gamePool[currentIndex];
    
    document.getElementById("char-name").textContent = currentCharacter.name;
    document.getElementById("char-category").textContent = currentCharacter.categories[0] || 'Unknown';
}

function handleChoice(action) {
    if (currentIndex >= gamePool.length) return;

    const currentCharacter = gamePool[currentIndex];

    // Card Animation Sweep
    const cardEl = document.getElementById("char-card");
    cardEl.style.transform = action === "pass" ? "translateX(-150%) rotate(-15deg)" : "translateX(150%) rotate(15deg)";
    
    setTimeout(() => {
        cardEl.style.transform = "none";
        cardEl.style.transition = "none";
        
        // Count update
        stats.totalReviewed++;
        if (action === "smash") {
            stats.smashes++;
            if (!favorites.includes(currentCharacter.name)) {
                favorites.push(currentCharacter.name);
            }
        } else {
            stats.passes++;
        }

        updateUIStats();
        renderFavorites();

        // Increment index and show next element
        currentIndex++;
        showCard();
        
        // Reset card properties
        setTimeout(() => {
            cardEl.style.transition = "transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), border-color 0.3s";
        }, 100);
    }, 300);
}

function updateUIStats() {
    document.getElementById("count").textContent = stats.totalReviewed;
    document.getElementById("pass-count").textContent = stats.passes;
    document.getElementById("smash-count").textContent = stats.smashes;
}

function renderFavorites() {
    const favList = document.getElementById("favorites-list");
    favList.innerHTML = "";

    favorites.forEach(item => {
        const li = document.createElement("li");
        li.textContent = item;
        favList.appendChild(li);
    });
}