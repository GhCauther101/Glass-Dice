const $ = id => document.getElementById(id);

// STATUS
const statusEl = $("status");
const rollBtn = $("rollBtn");

// ARENA
const duelArena = $("duelArena");
const singleArena = $("singleArena");
const singleSettings = $("singleSettings");
const resultLine = $("resultLine");

// GAME MODE
const duelModeBtn = $("duelModeBtn");
const singleModeBtn = $("singleModeBtn");
const diceCountSelect = $("diceCount");

// WALLPAPER SELECTION
const wallpaperSelect = document.querySelector('.wallpaper-select');
const wallpaperTrigger = document.getElementById('wallpaperTrigger');
const wallpaperName = document.getElementById('wallpaperName');

const wallpaperOptions = document.querySelectorAll('.wallpaper-option');

const customSelect = document.getElementById('diceCount');
const trigger = document.getElementById('diceCountTrigger');
const triggerText = trigger.querySelector('span');
const hiddenSelect = document.getElementById('diceCount');
const options = customSelect.querySelectorAll('.dice-options-list li');

let mode = "duel";
let spinCount = 0;
let rolling = false;
let singleDice = [];

const duelDice = [
{
    scene: $("scene1"),
    bounce: $("bounce1"),
    cube: $("cube1")
},
{
    scene: $("scene2"),
    bounce: $("bounce2"),
    cube: $("cube2")
}
];

// Face rotations for the six sides
const faceRotations = {
    1: [0, 0],
    2: [0, 90],
    3: [-90, 0],
    4: [90, 0],
    5: [0, -90],
    6: [0, 180]
};

const pipPositions = {
    1: ["mc"],
    2: ["tl", "br"],
    3: ["tl", "mc", "br"],
    4: ["tl", "tr", "bl", "br"],
    5: ["tl", "tr", "mc", "bl", "br"],
    6: ["tl", "tr", "ml", "mr", "bl", "br"]
};

function randomDie() {
    return Math.floor(Math.random() * 6) + 1;
}

// CREATE A GLASS DIE
function createDieHTML(index) {
    let faces = "";

    for (let face = 1; face <= 6; face++) {
        const pips = pipPositions[face]
        .map(position =>
            `<span class="pip ${position}"></span>`
        )
        .join("");

        faces += `
        <div class="face f${face}">
            ${pips}
        </div>
        `;
    }

    return `
        <div class="scene" id="singleScene${index}">
        <div class="bounce" id="singleBounce${index}">
            <div class="camera-angle">
            <div class="cube" id="singleCube${index}">
                ${faces}
            </div>
            </div>
        </div>
        <div class="shadow"></div>
        </div>
    `;
}

// BUILD SINGLE MODE DICE
function buildSingleDice() {
    const count = Number(diceCountSelect.value);

    singleArena.innerHTML = "";

    for (let i = 0; i < count; i++) {
        singleArena.insertAdjacentHTML(
        "beforeend",
        createDieHTML(i)
        );
    }

    singleDice = [];

    for (let i = 0; i < count; i++) {
        singleDice.push({
        scene: $(`singleScene${i}`),
        bounce: $(`singleBounce${i}`),
        cube: $(`singleCube${i}`)
        });
    }

    resultLine.style.display = "none";
    statusEl.textContent = "Ready to roll?";
}

diceCountSelect.addEventListener("change", () => {
    if (!rolling) buildSingleDice();
});

// SWITCH GAME MODE
function setMode(newMode) {
    if (rolling) 
        return;

    mode = newMode;

    const isSingle = mode === "single";

    duelArena.style.display = isSingle ? "none" : "flex";
    singleArena.style.display = isSingle ? "grid" : "none";
    singleSettings.style.display = isSingle ? "flex" : "none";

    duelModeBtn.classList.toggle("active", !isSingle);
    singleModeBtn.classList.toggle("active", isSingle);

    resultLine.style.display = "none";

    rollBtn.textContent = isSingle
        ? "✦ ROLL DICE"
        : "✦ SHUFFLE DICE";

    statusEl.textContent = "Ready to roll?";
}

duelModeBtn.addEventListener("click", () => {
    setMode("duel");
});

singleModeBtn.addEventListener("click", () => {
    setMode("single");
});

// COLOR SYSTEM
function setColor(hex) {
    const rgb = hex.match(/[a-f\d]{2}/gi)
        .map(v => parseInt(v, 16));

    document.documentElement.style.setProperty(
        "--accent", hex
    );

    document.documentElement.style.setProperty(
        "--rgb", rgb.join(",")
    );

    document.querySelectorAll(".swatch").forEach(btn => {
        btn.classList.toggle(
            "active",
            btn.dataset.color.toLowerCase() === hex.toLowerCase()
        );
    });
}

document.querySelectorAll(".swatch").forEach(btn => {
    btn.addEventListener("click", () => {
        setColor(btn.dataset.color);
    });
});


// Toggle dropdown open/close
trigger.addEventListener('click', () => {
  const isOpen = customSelect.classList.toggle('open');
  trigger.setAttribute('aria-expanded', isOpen);
});

// Handle option selection
options.forEach(option => {
  option.addEventListener('click', () => {
    // Update selected styling
    options.forEach(opt => {
      opt.classList.remove('selected');
      opt.removeAttribute('aria-selected');
    });
    option.classList.add('selected');
    option.setAttribute('aria-selected', 'true');

    // Update button label and hidden <select>
    triggerText.textContent = option.textContent;
    hiddenSelect.value = option.dataset.value;
    hiddenSelect.dispatchEvent(new Event('change')); // Fires your existing dice logic

    // Close menu
    customSelect.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
  });
});

// Close when clicking outside
document.addEventListener('click', (e) => {
  if (!customSelect.contains(e.target)) {
    customSelect.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
  }
});


// ANIMATE DICE
function animateDice(diceList, results, onComplete) {
    if (rolling) 
        return;

    rolling = true;
    rollBtn.disabled = true;

    resultLine.style.display = "none";
    statusEl.textContent = "Rolling...";
    statusEl.style.color = "#a1a1aa";

    spinCount++;

    diceList.forEach((die, index) => {
        const [targetX, targetY] =
        faceRotations[results[index]];

        const direction = index % 2 === 0 ? 1 : -1;

        const extraX =
        spinCount * 720 + (2 + randomDie()) * 360;

        const extraY =
        spinCount * 720 * direction +
        randomDie() * 360;

        die.scene.classList.add("rolling");

        die.bounce.style.transition = "none";
        die.bounce.style.transform = "translateY(-25px)";

        die.cube.style.transition =
        "transform 1.15s cubic-bezier(.15,.75,.2,1)";

        die.cube.style.transform =
        `rotateX(${extraX + targetX}deg)
        rotateY(${extraY + targetY}deg)`;
    });

    // Landing bounce
    setTimeout(() => {
        diceList.forEach(die => {
        die.bounce.style.transition =
            "transform .28s cubic-bezier(.2,.8,.3,1)";

        die.bounce.style.transform = "translateY(0px)";
        die.scene.classList.remove("rolling");
        });
    }, 850);

    // Finish
    setTimeout(() => {
        rolling = false;
        rollBtn.disabled = false;
        onComplete(results);
    }, 1300);
}

// DUEL MODE
function rollDuel() {
    const results = [
        randomDie(),
        randomDie()
    ];

    animateDice(duelDice, results, ([you, competitor]) => {
        if (you > competitor) {
        statusEl.textContent =
            `✦ YOU WIN! ${you} - ${competitor}`;

        statusEl.style.color = "#10da10";

        } else if (competitor > you) {
        statusEl.textContent =
            `COMPETITOR WINS! ${you} - ${competitor}`;

        statusEl.style.color = "#f43f5e";

        } else {
        statusEl.textContent =
            `DRAW! ${you} - ${competitor}`;

        statusEl.style.color = "#e4e4e7";
        }
    });
}

// SINGLE MODE
function rollSingle() {
    const results = singleDice.map(() => randomDie());

    animateDice(singleDice, results, values => {
        const total = values.reduce((sum, value) => sum + value, 0);

        resultLine.innerHTML = `
        ${values.join(" - ")}
        <span class="result-total">
            ${values.length} DICE · TOTAL: ${total}
        </span>
        `;

        resultLine.style.display = "block";

        statusEl.textContent = "Roll completed!";
        statusEl.style.color = "var(--accent)";
    });
}

// MAIN ROLL BUTTON
function rollDice() {
    if (rolling) return;

    if (mode === "single") {
        rollSingle();
    } else {
        rollDuel();
    }
}

rollBtn.addEventListener("click", rollDice);

// CLICK OR TAP THE DICE ARENA TO ROLL
duelArena.addEventListener("click", () => {
    if (mode === "duel") {
        rollDice();
    }
    });

    singleArena.addEventListener("click", () => {
    if (mode === "single") {
        rollDice();
    }
});

document.addEventListener("keydown", (event) => {
    if (
        event.code === "Space" ||
        event.code === "Enter"
    ) {
        if (
        event.target.tagName === "BUTTON" ||
        event.target.tagName === "SELECT"
        ) return;

        event.preventDefault();
        rollDice();
    }
});

// INITIALIZE
buildSingleDice();
setMode("duel");

const wallpapers = {
    none: '',

    forest:
        "url('./assets/images/forest.png')",

    mountain:
        "url('./assets/images/mountains.png')",

    ocean:
        "url('./assets/images/ocean.png')",

    beach:
        "url('./assets/images/beach.png')",

    city:
        "url('./assets/images/city-neon.png')",

    "theamed":
        "url('./assets/images/theamed.png')",
};

document.querySelectorAll('.wallpaper-option')
    .forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.wallpaper-option')
                .forEach(b => b.classList.remove('active'));

            btn.classList.add('active');

            const selected = btn.dataset.wallpaper;
            const background = wallpapers[selected];

            document.body.style.setProperty(
                '--selected-wallpaper',
                background || 'none'
            );
        });
    }
);


wallpaperTrigger.addEventListener('click', () => {
  wallpaperSelect.classList.toggle('open');
});

wallpaperOptions.forEach(option => {

  option.addEventListener('click', () => {

    wallpaperOptions.forEach(item =>
      item.classList.remove('active')
    );

    option.classList.add('active');

    const selected = option.dataset.wallpaper;
    const name = option.querySelector('span:nth-child(2)').textContent;
    const preview = option.querySelector('.wallpaper-preview');

    wallpaperName.textContent = name;

    const currentPreview = wallpaperTrigger.querySelector('.wallpaper-preview');

    currentPreview.className = preview.className;

    wallpaperSelect.classList.remove('open');

    // Apply your existing wallpaper changing logic
    if (typeof wallpapers !== 'undefined') {
      document.body.style.setProperty(
        '--selected-wallpaper',
        wallpapers[selected] || 'none'
      );
    }

  });

});

// Close when clicking outside
document.addEventListener('click', (e) => {
  if (!wallpaperSelect.contains(e.target)) {
    wallpaperSelect.classList.remove('open');
  }
});