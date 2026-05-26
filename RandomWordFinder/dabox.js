import { pet, savePet } from "./LanguiniHomepage.js";

console.log("dabox.js loaded");

async function getSavedWords() {
  const result = await chrome.storage.local.get(["activeWords", "lastUpdated"]);
  return {
    words: result.activeWords || [],
    lastUpdated: result.lastUpdated || null,
  };
}

function formatDate(timestamp) {
  if (!timestamp) return "Never";
  return new Date(timestamp).toLocaleString();
}

async function renderWordList() {
  const wordListEl = document.getElementById("wordList");
  const updatedEl = document.getElementById("lastUpdatedText");

  if (!wordListEl) {
    console.error("wordList element not found");
    return;
  }

  const { words, lastUpdated } = await getSavedWords();

  wordListEl.innerHTML = "";

  if (words.length === 0) {
    wordListEl.textContent = "No words yet.";
  } else {
    for (const word of words) {
      const chip = document.createElement("span");
      chip.textContent = word;
      chip.className = "word-chip";
      wordListEl.appendChild(chip);
    }
  }

  if (updatedEl) {
    updatedEl.textContent = `Last updated: ${formatDate(lastUpdated)}`;
  }
}

async function initializePopup() {
  const randomWordBtn = document.getElementById("randomWordBtn");
  const exportPetBtn = document.getElementById("exportPetBtn");

  if (randomWordBtn) {
    randomWordBtn.addEventListener("click", async () => {
      console.log("Random Word button clicked");
      await renderWordList();
    });
  }

  if (exportPetBtn) {
    exportPetBtn.addEventListener("click", exportPetToFile);
  }

  await renderWordList();
}

document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM loaded");
  initializePopup().catch((error) => {
    console.error("Popup initialization failed:", error);
  });
});

function exportPetToFile() {
  savePet(pet);

  const dataStr = JSON.stringify(pet, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "languini-pet.json";
  a.click();

  URL.revokeObjectURL(url);
}
