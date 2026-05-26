import { PetBase } from "./PetInfo/PetModel.js";

function loadPetData()  {
  const savedData = localStorage.getItem("languiniPetObject");

  if (!savedData) return null;

  let data;

  try {
    data = JSON.parse(savedData);
  } catch (error) {
    console.error("Saved pet data is broken:", error);
    localStorage.removeItem("languiniPetObject");
    return null;
  }

  if (!Array.isArray(data.pets)) {
    localStorage.removeItem("languiniPetObject");
    return null;
  }

  data.pets = data.pets.map((petData) => {
    const pet = new PetBase(petData.name, petData.image);
    Object.assign(pet, petData);
    return pet;
  });

  // check if currentPetIndex is a number, if null, set it to 0
  if (typeof data.currentPetIndex !== "number") {
    data.currentPetIndex = 0;
  }

  return data;
}

function initializePet() {
  // make a new pet with a default name
  return {
    pets: [
      new PetBase("Languini", "./Asset/awesome_snake.png")
      //new PetBase("default pet name", "./Asset/rittblue.jpg")
    ],
    currentPetIndex: 0
  };
}

function savePet(pet) {
  localStorage.setItem("languiniPetObject", JSON.stringify(pet));
}

function getOrCreatePet() {
  let pet = loadPetData();

  if (pet == null) {
    pet = initializePet();
    savePet(pet);
  }

  return pet;
}

// Slider
const petData = getOrCreatePet();
let pets = petData.pets;
let currentPetIndex = petData.currentPetIndex;

function renderCurrentPet() {
  const petImage = document.getElementById("pet-image");
  const petName = document.getElementById("pet-name");
  const petPersonality = document.getElementById("pet-personality");
  const hungerBar = document.getElementById("hungerBar");
  const boredomBar = document.getElementById("boredomBar");
  const hungerNum = document.getElementById("hungerValue");
  const boredomNum = document.getElementById("boredomValue");

  if (!pets.length) return;

  const currentPet = pets[currentPetIndex];
  petImage.src = currentPet.image; 
  petName.textContent = currentPet.name;
  petPersonality.textContent = currentPet.personality.name;
  petImage.alt = currentPet.name;

  hungerBar.style.width = (currentPet.hunger / currentPet.hungerMax) * 100 + "%";
  boredomBar.style.width = (currentPet.boredom / currentPet.boredomMax) * 100 + "%";
  hungerNum.textContent = `${currentPet.hunger}/${currentPet.hungerMax}`;
  boredomNum.textContent = `${currentPet.boredom}/${currentPet.boredomMax}`;
}

// Left Arrow
function showPreviousPet() {
  if (!pets.length) return;

  currentPetIndex = (currentPetIndex - 1 + pets.length) % pets.length;
  petData.currentPetIndex = currentPetIndex;
  savePet(petData);
  renderCurrentPet();
}

// Right Arrow
function showNextPet() {
  if (!pets.length) return;

  currentPetIndex = (currentPetIndex + 1) % pets.length;
  petData.currentPetIndex = currentPetIndex;
  savePet(petData);
  renderCurrentPet();
}

function openAddPetForm() {
  document.getElementById("addPetFormWrapper").classList.remove("hidden");
  document.querySelector(".pet-stats").classList.add("hidden");
}

function closeAddPetForm() {
  document.getElementById("addPetFormWrapper").classList.add("hidden");
  document.querySelector(".pet-stats").classList.remove("hidden");
  document.getElementById("newPetName").value = "";
  document.getElementById("newPetImage").value = "";
}

function readFileAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

const PET_IMAGES = [
  "./Asset/awesome_snake.png",
  "./Asset/awesome_snake_green.png",
  "./Asset/awesome_snake_blue.png",
  "./Asset/Rittical.png",
  "./Asset/rittblack.jpg",
  "./Asset/rittblue.jpg"
];

function getRandomPetImage() {
  return PET_IMAGES[Math.floor(Math.random() * PET_IMAGES.length)];
}

function saveNewPet() {
  const nameInput = document.getElementById("newPetName");
  const imageSelect = document.getElementById("newPetImage");

  const petName = nameInput.value.trim();
  const selectedImage = imageSelect.value;

  if (!petName) {
    alert("Please enter a pet name.");
    return;
  }

  const newPet = new PetBase(petName, selectedImage);

  pets.push(newPet);
  currentPetIndex = pets.length - 1;

  petData.pets = pets;
  petData.currentPetIndex = currentPetIndex;

  savePet(petData);
  renderCurrentPet();
  closeAddPetForm();
}

// function testInitializePet() {
//   pet = initializePet();
//   document.getElementById("pet-image").setAttribute("src", pet.image);
// }

// sends a message to the background service worker
// which is capable of injecting scripts into the active page
// todo, extend to
async function testSendMessage() {
  // for best results, test with this page
  // https://en.wikipedia.org/wiki/Super_Bowl_LV
  let removalWord = "football";
  console.log("sending message to background service worker...");
  // messages must have this format, and can only remove one word at a time
  let wordsRemoved = await chrome.runtime.sendMessage({ id: "removeWord", word: removalWord });
  console.log("Removed words: " + wordsRemoved.response);
}

async function testFeedPet() {
  const pet = pets[currentPetIndex];
  //pet.hunger = 10;
  await pet.feed();
  renderCurrentPet();
}

// when the alarm is received from the service worker, decrements all pets' hunger
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name == 'pet-hunger-alarm') {
      console.log("hunger alarm tick");
      for (let pet of pets) {
        pet.hungerTick();
        renderCurrentPet();
      }
  }
  if (alarm.name == 'pet-boredom-alarm') {
    console.log("boredom alarm tick");
    for (let pet of pets) {
      pet.boredomTick();
      renderCurrentPet();
    }
  }
})
  
// update the image to show the pet image
// document.getElementById("pet-image").setAttribute("src", pet.image);

document.addEventListener("DOMContentLoaded", () => {
  renderCurrentPet();

  document.getElementById("prevPetBtn").addEventListener("click", showPreviousPet);
  document.getElementById("nextPetBtn").addEventListener("click", showNextPet);

  document.getElementById("openAddPetBtn").addEventListener("click", openAddPetForm);
  document.getElementById("cancelAddPetBtn").addEventListener("click", closeAddPetForm);
  document.getElementById("savePetBtn").addEventListener("click", saveNewPet);

  document.getElementById("testHTMLGrab").addEventListener("click", testFeedPet);
});

const capBtn = document.getElementById("capBtn");
let holdInterval = null;
let holdTimeout = null;

function spawnHearts(amount = 6) {
  const container = document.getElementById("heartContainer");

  for (let i = 0; i < amount; i++) {
    const heart = document.createElement("div");

    heart.className = "heart";
    heart.textContent = "❤️";

    heart.style.left = Math.random() * 160 + 20 + "px";
    heart.style.top = Math.random() * 100 + 80 + "px";

    container.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, 1500);
  }

  const currentPet = pets[currentPetIndex];
  currentPet.boredom += amount;
  if (currentPet.boredom < 0) {
    currentPet.boredom = 0;
  }
  if (currentPet.boredom > 100){
    currentPet.boredom = 100;
  }

  petData.pets = pets;
  savePet(petData);
}
capBtn.addEventListener("mousedown", () => {

  // delay before hold mode starts
  holdTimeout = setTimeout(() => {

    // small repeated heart bursts
    holdInterval = setInterval(() => {
      spawnHearts(2, false);
      renderCurrentPet();
      squishPet();
    }, 200);

  }, 150);
});
capBtn.addEventListener("click", () => {
    if (!holdInterval) {
    spawnHearts(6);
    renderCurrentPet();
    squishPet();
  }
});
function stopHolding() {
  clearTimeout(holdTimeout);
  clearInterval(holdInterval);

  holdTimeout = null;
  holdInterval = null;

  renderCurrentPet();
}
capBtn.addEventListener("mouseup", stopHolding);
capBtn.addEventListener("mouseleave", stopHolding);
// custom cursor that will add in the big hand gif
const fakeCursor = document.getElementById("fakeCursor");

capBtn.addEventListener("mouseenter", () => {
  fakeCursor.style.display = "block";
});

capBtn.addEventListener("mouseleave", () => {
  fakeCursor.style.display = "none";
});

document.addEventListener("mousemove", (e) => {
  fakeCursor.style.left = e.clientX + "px";
  fakeCursor.style.top = e.clientY + "px";
});

// animation for the pet image
const petImage = document.getElementById("pet-image");

function squishPet() {

  petImage.classList.remove("pet-squish");

  // restart animation reliably
  void petImage.offsetWidth;

  petImage.classList.add("pet-squish");
};


// Donate your pet here. 
document.getElementById("donateBtn").addEventListener("click", () => {
if (pets.length === 0) return;

pets.splice(currentPetIndex, 1); 
if (currentPetIndex >= pets.length) {
  currentPetIndex = pets.length - 1;  
}
// If there are no pets left, add a default pet
if  (pets.length === 0) {
  pets.push(new PetBase("Languini", "./Asset/awesome_snake.png"));
  petData.currentPetIndex = 0;
}
// Save the Pet List / Update the Pet List
petData.pets = pets;
savePet(petData);
renderCurrentPet();
});

const pet = petData;

export { pet, savePet };