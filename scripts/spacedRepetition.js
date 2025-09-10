// spacedRepetition.js
class SpacedRepetition {
    constructor() {
      this.scheduling = {
        1: 1,    // 1 day
        2: 3,    // 3 days
        3: 7,    // 1 week
        4: 14,   // 2 weeks
        5: 30,   // 1 month
      };
    }
  
    scheduleReview(confidence, lastReviewed) {
      const daysToAdd = this.scheduling[confidence];
      const nextReview = new Date(lastReviewed);
      nextReview.setDate(nextReview.getDate() + daysToAdd);
      return nextReview;
    }
  }
  