/* 
create an alarm that fires every 30 seconds (for testing)
which decrements every pet's hunger by 10
*/

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
    console.log("Congrats on installing!");
    const hungerAlarm = await chrome.alarms.get("pet-hunger-alarm");
    if (!hungerAlarm) {
        await chrome.alarms.create('pet-hunger-alarm', {
            delayInMinutes: 0,
            periodInMinutes: 0.5
        });
    }
    const boredomAlarm = await chrome.alarms.get("pet-boredom-alarm");
    if (!boredomAlarm) {
        await chrome.alarms.create('pet-boredom-alarm', {
            delayInMinutes: 0,
            periodInMinutes: 0.5
        });
    }
});

function removeWord(word) {
    // using regex to match words with any case
    let searchString = RegExp(word, "gi");

    // get the number of words to be removed
    let instances = document.body.innerHTML.match(searchString).length;

    // replaces the word's letters with the same amount of #s
    // fun fact: this is called an octothorpe!
    // but i just call it a hashtag anyway
    var replacement = '#'.repeat(word.length);
    document.body.innerHTML = document.body.innerHTML.replaceAll(searchString, replacement);
    return instances;
}

// you can call async functions in addListener callbacks? sick!
// this just gets the object for the current focused tab
async function getCurrentTab() {
    let queryOptions = { active: true, lastFocusedWindow: true };
    // `tab` will either be a `tabs.Tab` instance or `undefined`.
    let [tab] = await chrome.tabs.query(queryOptions);
    return tab;
}

// when it receives the removeWord message, injects the removeWord function into the current page
// oh my fucking god i hate async now
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.id === "removeWord") {
        getCurrentTab().then((currentTab) => {
            // console.log("Received message " + currentTab.id);
            chrome.scripting.executeScript({
                target: { tabId: currentTab.id },
                func: removeWord,
                args: [message.word]
            }).then((injectionResult) => {
                // console.log("from background script, removed this many: " + injectionResult[0].result);
                sendResponse({ response: injectionResult[0].result });
            })
        })
    }
    return true;
})