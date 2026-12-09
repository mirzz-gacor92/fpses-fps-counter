
// =================================
// FPSES - GYRA
// Main JavaScript
// =================================

// ELEMENTS
const fpsDisplay = document.getElementById("fpsDisplay");
const fpsToggle = document.getElementById("fpsToggle");
const fpsColor = document.getElementById("fpsColor");
const fpsSize = document.getElementById("fpsSize");
const fpsRotate = document.getElementById("fpsRotate");
const fpsMs = document.getElementById("fpsMs");
const preview = document.querySelector(".preview");

// FPS COUNTER STATE
let fpsEnabled = true;
let animationId = null;
let frameCount = 0;
let lastTime = 0;
let lastUpdate = 0;

// APPLY SETTINGS
function updateSettings() {

    fpsEnabled = fpsToggle.checked;

    fpsDisplay.style.display =
        fpsEnabled ? "block" : "none";

    fpsDisplay.style.color = fpsColor.value;

    fpsDisplay.style.fontSize =
        fpsSize.value + "px";

    fpsDisplay.style.transform =
    `translate(-50%, -50%) rotate(${fpsRotate.value}deg)`;

    fpsDisplay.style.transition = "0.2s";
}

// FPS PREVIEW COUNTER
/** @param {number} timestamp */
function calculateFPS(timestamp = 0) {

    if (!fpsEnabled) {
        animationId = null;
        return;
    }

    if (lastTime === 0) {
        lastTime = timestamp;
        lastUpdate = timestamp;
    }

    frameCount++;

    const interval = Number(fpsMs.value);

    if (timestamp - lastUpdate >= interval) {

        const elapsed = timestamp - lastTime;

        const fps = Math.round(
            frameCount * 1000 / elapsed
        );

        fpsDisplay.textContent = fps + " FPS";

        frameCount = 0;
        lastTime = timestamp;
        lastUpdate = timestamp;
    }

    animationId =
        requestAnimationFrame(calculateFPS);
}

// START COUNTER
function startCounter() {

    if (animationId !== null) return;

    lastTime = 0;
    lastUpdate = 0;
    frameCount = 0;

    animationId =
        requestAnimationFrame(calculateFPS);
}

// STOP COUNTER
function stopCounter() {

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
}

// EVENT LISTENERS
fpsToggle.addEventListener("change", () => {

    updateSettings();

    if (fpsToggle.checked) {
        startCounter();
    } else {
        stopCounter();
    }

});

fpsColor.addEventListener("input", updateSettings);
fpsSize.addEventListener("input", updateSettings);
fpsRotate.addEventListener("input", updateSettings);

// INITIALIZE
updateSettings();
startCounter();

console.log("FPSES initialized successfully!");


// DRAG FPS DISPLAY

let isDragging = false;
let dragOffsetX = 0;
let dragOffsetY = 0;

fpsDisplay.addEventListener("pointerdown", (e) => {
    isDragging = true;

    const fpsRect = fpsDisplay.getBoundingClientRect();

    dragOffsetX = e.clientX - fpsRect.left;
    dragOffsetY = e.clientY - fpsRect.top;

    fpsDisplay.setPointerCapture(e.pointerId);
    fpsDisplay.style.cursor = "grabbing";

    e.preventDefault();
});

fpsDisplay.addEventListener("pointermove", (e) => {
    if (!isDragging) return;

    const rect = preview.getBoundingClientRect();

    const halfW = fpsDisplay.offsetWidth / 2;
    const halfH = fpsDisplay.offsetHeight / 2;

    const pointerX =
        e.clientX - rect.left - preview.clientLeft;

    const pointerY =
        e.clientY - rect.top - preview.clientTop;

    const x = Math.max(
        halfW,
        Math.min(
            pointerX - dragOffsetX + halfW,
            preview.clientWidth - halfW
        )
    );

    const y = Math.max(
        halfH,
        Math.min(
            pointerY - dragOffsetY + halfH,
            preview.clientHeight - halfH
        )
    );

    fpsDisplay.style.left = x + "px";
    fpsDisplay.style.top = y + "px";
});

function stopDragging() {
    isDragging = false;
    fpsDisplay.style.cursor = "grab";
}

fpsDisplay.addEventListener("pointerup", stopDragging);
fpsDisplay.addEventListener("pointercancel", stopDragging);
