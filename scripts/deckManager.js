// deckManager.js
class DeckManager {
    constructor() {
      this.decks = JSON.parse(localStorage.getItem("decks")) || {};
    }
  
    addDeck(name) {
      if (!this.decks[name]) {
        this.decks[name] = [];
        this.saveDecks();
      }
    }
  
    addCard(deckName, card) {
      if (this.decks[deckName]) {
        this.decks[deckName].push(card);
        this.saveDecks();
      }
    }
  
    saveDecks() {
      localStorage.setItem("decks", JSON.stringify(this.decks));
    }
  }
  