// stats.js
class Statistics {
    constructor() {
      this.stats = JSON.parse(localStorage.getItem('stats')) || {};
    }
  
    updateStats(deckName, cardId, confidence) {
      if (!this.stats[deckName]) this.stats[deckName] = {};
      this.stats[deckName][cardId] = {
        confidence,
        lastReviewed: new Date(),
      };
      this.saveStats();
    }
  
    saveStats() {
      localStorage.setItem('stats', JSON.stringify(this.stats));
    }
  }
  