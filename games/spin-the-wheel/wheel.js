let allCharacters = [];
let currentPool = [];
const activeCategories = new Set();

const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');
const spinBtn = document.getElementById('spin-btn');
const activePointerText = document.getElementById('active-pointer-text');
const winnerModal = document.getElementById('winner-modal');
const winnerNameSpan = document.getElementById('winner-name');

// Wheel physics variables
let startAngle = 0;
let spinTimeout = null;
let spinAngleStart = 10;
let spinTime = 0;
let spinTimeTotal = 0;

// Hardcoded colors for the slices
const colors = ["#ff0055", "#00d2ff", "#00e676", "#ffe600", "#aa00ff", "#ff9100"];

// 1. Fetch Characters JSON
fetch('../../characters.json')
    .then(res => res.json())
    .then(data => {
        allCharacters = data;
        generateCheckboxes();
        updatePool();
    })
    .catch(err => console.error("Error loading JSON:", err));

// 2. Auto-generate checkboxes from JSON categories
function generateCheckboxes() {
    const filtersDiv = document.getElementById('category-filters');
    const categories = new Set();
    
    allCharacters.forEach(char => {
        char.categories.forEach(cat => categories.add(cat));
    });

    categories.forEach(cat => {
        const label = document.createElement('label');
        label.innerHTML = `<input type="checkbox" value="${cat}" onchange="toggleCategory('${cat}')"> ${cat.toUpperCase()}`;
        filtersDiv.appendChild(label);
    });
}

function toggleCategory(cat) {
    if (activeCategories.has(cat)) {
        activeCategories.delete(cat);
    } else {
        activeCategories.add(cat);
    }
    updatePool();
}

// Listen for custom textbox input
document.getElementById('custom-names').addEventListener('input', updatePool);

// 3. Merge Checkboxes & Textarea to build the wheel pool (Removes duplicates)
function updatePool() {
    let pool = new Set();

    // Add checked categories
    allCharacters.forEach(char => {
        const hasActiveCat = char.categories.some(cat => activeCategories.has(cat));
        if (hasActiveCat) {
            pool.add(char.name);
        }
    });

    // Add custom names
    const textInput = document.getElementById('custom-names').value;
    const customLines = textInput.split('\n');
    customLines.forEach(line => {
        const trimmed = line.trim();
        if (trimmed !== "") {
            pool.add(trimmed);
        }
    });

    currentPool = Array.from(pool);
    document.getElementById('pool-count').textContent = currentPool.length;
    
    // Enable/Disable spin button
    if (currentPool.length > 0) {
        spinBtn.disabled = false;
        activePointerText.textContent = "Ready to Spin!";
    } else {
        spinBtn.disabled = true;
        activePointerText.textContent = "Select categories to begin";
    }

    drawWheel();
}

// 4. Draw the wheel
function drawWheel() {
    const len = currentPool.length === 0 ? 1 : currentPool.length;
    const arc = Math.PI / (len / 2);
    ctx.clearRect(0, 0, 500, 500);

    for (let i = 0; i < len; i++) {
        const angle = startAngle + i * arc;
        ctx.fillStyle = colors[i % colors.length];
        
        ctx.beginPath();
        ctx.arc(250, 250, 240, angle, angle + arc, false);
        ctx.lineTo(250, 250);
        ctx.fill();
        
        ctx.save();
        ctx.fillStyle = "#fff";
        ctx.restore();
    }

    // Draw center hole to make it look like a wheel
    ctx.beginPath();
    ctx.arc(250, 250, 50, 0, 2 * Math.PI, false);
    ctx.fillStyle = "#1f2833";
    ctx.fill();

    // Continuous text update during spin
    if (currentPool.length > 0) {
        const degrees = startAngle * 180 / Math.PI + 90;
        const arcd = arc * 180 / Math.PI;
        const index = Math.floor((360 - (degrees % 360)) / arcd) % currentPool.length;
        // Fix for negative index
        const normalizedIndex = (index + currentPool.length) % currentPool.length;
        activePointerText.textContent = currentPool[normalizedIndex];
    }
}

// 5. Spin Mechanism
function rotateWheel() {
    spinTime += 30;
    if (spinTime >= spinTimeTotal) {
        stopRotateWheel();
        return;
    }
    const spinAngle = spinAngleStart - easeOut(spinTime, 0, spinAngleStart, spinTimeTotal);
    startAngle += (spinAngle * Math.PI / 180);
    drawWheel();
    spinTimeout = setTimeout(rotateWheel, 30);
}

function stopRotateWheel() {
    clearTimeout(spinTimeout);
    winnerNameSpan.textContent = activePointerText.textContent;
    winnerModal.style.display = 'flex';
    spinBtn.disabled = false;
}

function easeOut(t, b, c, d) {
    const ts = (t /= d) * t;
    const tc = ts * t;
    return b + c * (tc + -3 * ts + 3 * t);
}

spinBtn.addEventListener('click', () => {
    spinBtn.disabled = true;
    spinAngleStart = Math.random() * 10 + 10;
    spinTime = 0;
    spinTimeTotal = Math.random() * 3000 + 4000; // Spins for 4-7 seconds
    rotateWheel();
});

document.getElementById('close-modal').addEventListener('click', () => {
    winnerModal.style.display = 'none';
});
