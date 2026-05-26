export class PetBase {
  static personalities = [
    {
      name:"Sporty",
      description:"This pet loves being active outdoors",
      favoriteWords:["ball", "stick", "running", "walking", "run" , "walk", "fetch", "throw", "dance"]
    },
    {
      name:"Gamer",
      description:"This pet loves to play video games",
      favoriteWords:["emote", "shoot", "shot", "rush", "defend", "attack", "fun", "bored", "toxic"]
    }
  ];

  constructor(name, image) {
    this.name = name;
    this.image = image;
    this.birthday = Date.now();
    this.health = 100;
    this.hunger = 100;
    this.hungerMax = 100;

    // amount of hunger restored upon eating an edible word
    this.hungerRestored = 1;

    // multiplier applied to hungerRestored for eating a favorite word
    this.favoriteBonus = 2;

    // pet leaves if its boredom reaches the max
    this.boredom = 0;
    this.boredomMax = 100;

    // pet gets sick if it eats disease related words?
    this.isSick = false;

    // pet gets dirty if it eats dirty words
    this.isDirty = false;

    // TODO: needs a getTraits() function to draw from PetPersonalities.json
    // as well as getting the list of edible words for that trait
    // and a random set of favorites from the edible words
    this.traits = [];
    this.favoriteWords = [];
    this.edibleWords = [];

    // just adding everything to favoriteWords for now lol
    let rando = Math.floor(Math.random() * PetBase.personalities.length);
    this.personality = PetBase.personalities[rando];
    console.log(`${this.name}'s favorite words are: ${this.personality.favoriteWords}`);
  }

  hungerTick() {
    // call this in the background manager using a timer to tick down hunger
    // when hunger is 0, health will start to tick down instead
    if (this.hunger > 0) {
      this.hunger-=10;
    } else if (this.health > 0) {
      this.health-=10;
    } else {
      this.faint();
    }
  }

  faint() {
    // TODO
  }

  test1(stuff) {
    console.log("Hello, ${stuff}");
  }
  boredomTick() {
    if (this.boredom < this.boredomMax) {
      this.boredom-=10;
    } else {
      this.leave();
    }
  }

  leave() {
    // TODO
  }

  //is this irrelevant because of the petting action?
  play() {
    // very simple for now, just sets boredom back to the minimum
    this.boredom = 0;
  }

  _listifyPage(document) {
    // returns a list of words in the page body
    // regex moment!! (\s splits by any whitespace character, which includes spaces and newline (\n))
    // entries can still include punctuation
    return document.body.innerText.split(/\s/);
  }

  secretFeed() {
    this.hunger++;
  }

  // feed(document) {
  //   // string list pageContent: a list of every individual word on the page (without punctuation or capitalization).
  //   var listOfText = this._listifyPage(document);

  //   for (let word of listOfText) {
  //     // check if the word is a favorite
  //     for (let favWord of this.favoriteWords) {
  //       if (word.includes(favWord)) {
  //         this.hunger += this.hungerRestored * this.favoriteBonus;
  //       }
  //     }

  //     // check if the word is edible
  //     for (let edibleWord of this.edibleWords) {
  //       if (word.includes(edibleWord)) {
  //         this.hunger += this.hungerRestored;
  //       }
  //     }
  //   }

  //   // make sure the hunger didn't go over the max
  //   if (this.hunger > this.hungerMax) {
  //     this.hunger = this.hungerMax;
  //   }
  // }
  async feed() {
    // first remove words from the page
    // for each word in favoritewords, remove that word from the page
    console.log(`${this.name} tries to feed!`);
    for (let favWord of this.personality.favoriteWords) {
      console.log(`trying to eat the word ${favWord}`);
      let wordsRemoved = await chrome.runtime.sendMessage({ id: "removeWord", word: favWord });
      if (!wordsRemoved.response) {
        continue;
      }

      // add (removed//10)+1 to hunger
      // (+1 is for every word instance to give a minimum of 1 hunger);
      let hungerRestored = Math.floor(wordsRemoved.response/10)+1;
      this.hunger += hungerRestored;

      console.log(`${this.name} hunger restored by ${hungerRestored}`);

      // if hunger is now > full, set it to full and stop
      if (this.hunger >= this.hungerMax) {
        console.log(`${this.name} hunger at max!`)
        this.hunger = this.hungerMax;
        break;
      }
    }
  }
  toJSON() {
    return {
      name: this.name,
      image: this.image,
      birthday: this.birthday,
      health: this.health,
      hunger: this.hunger,
      hungerMax: this.hungerMax,
      hungerRestored: this.hungerRestored,
      favoriteBonus: this.favoriteBonus,
      boredom: this.boredom,
      boredomMax: this.boredomMax,
      isSick: this.isSick,
      isDirty: this.isDirty,
      traits: this.traits,
      favoriteWords: this.favoriteWords,
      edibleWords: this.edibleWords,
    };
  }
}

window.PetBase = PetBase;