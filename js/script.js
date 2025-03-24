// Rotating text for "jesutomisin is ___"
const phrases = [
    "a writer",
    "working on being happy",
    "trying his best",
    "mysterious",
    "an alleged author",
    "in love",
    "inspired!",
    "present in this moment",
    "overthinking",
    "listening",
    "failing slowly and sexily",
    "tired",
    "going mad",
    "teaching, poorly",
    "doing pretty good these days",
    "who he is.",
    "observing"
];

// Rotating text for "currently working on ___"
const workPhrases = [
    "a new novel about vitamins and explosions.",
    "finding the perfect word.",
    "too many things, all at once, all the time.",
    "having more time to read.",    
    "understanding silence.",
    "a short story.",
    "actioning therapy.",
    "cleaning his house.",
    "changing something on this website."
];

const rotatingText = document.getElementById("rotating-text");
const rotatingWork = document.getElementById("rotating-work");

let currentPhraseIndex = 0;
let currentWorkIndex = 0;

function rotateMainText() {
    rotatingText.style.opacity = 0;

    setTimeout(() => {
        currentPhraseIndex = (currentPhraseIndex + 1) % phrases.length;
        rotatingText.textContent = phrases[currentPhraseIndex];
        rotatingText.style.opacity = 1;
    }, 500);
}

function rotateWorkText() {
    rotatingWork.style.opacity = 0;
    
    setTimeout(() => {
        currentWorkIndex = (currentWorkIndex + 1) % workPhrases.length;
        rotatingWork.textContent = workPhrases[currentWorkIndex];
        rotatingWork.style.opacity = 1;
    }, 500);
}

// Set intervals for text rotation
// First text rotates every 4 seconds
setInterval(rotateMainText, 4000);

// Second text rotates every 6 seconds (offset from the first one)
setInterval(rotateWorkText, 6000);