// Инициализация менеджера колод
const deckManager = {
  decks: {},
  addDeck(name, displayName, frontLanguage, backLanguage) {
    this.decks[name] = {
      displayName: displayName,
      frontLanguage: frontLanguage,
      backLanguage: backLanguage,
      cards: []
    };
  },
  addCard(deckName, card) {
    if (this.decks[deckName]) {
      this.decks[deckName].cards.push(card);
    }
  },
  saveDecks() {
    localStorage.setItem("decks", JSON.stringify(this.decks));
  },
  loadDecks() {
    const decks = localStorage.getItem("decks");
    if (decks) {
      this.decks = JSON.parse(decks);
    }
  }
};

// Функция для озвучивания текста
function speakText(text, lang) {
  if ('speechSynthesis' in window) {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    window.speechSynthesis.speak(utterance);
  } else {
    console.error("Web Speech API не поддерживается в этом браузере.");
  }
}

// Функция для загрузки JSON-файла
async function loadJSON(filePath) {
  try {
    const response = await fetch(filePath);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Ошибка загрузки файла ${filePath}:`, error);
    return null;
  }
}

// Функция для автоматического импорта всех JSON-файлов из assets/cards
async function autoImportCards() {
  const cardFiles = ["assets/cards/french_flashcards.json"];

  for (const file of cardFiles) {
    const jsonData = await loadJSON(file);
    if (jsonData) {
      importDecksFromJSON(jsonData);
    }
  }
}

// Функция для импорта колод из JSON
function importDecksFromJSON(jsonData) {
  if (!jsonData || !jsonData.decks) {
    console.error("Некорректный формат JSON.");
    return;
  }

  jsonData.decks.forEach((deckData) => {
    const { name, displayName, frontLanguage, backLanguage, cards, tags } = deckData;
    deckManager.addDeck(name, displayName, frontLanguage, backLanguage);

    cards.forEach((card) => {
      deckManager.addCard(name, {
        front: card.front,
        back: card.back,
        pronunciation: card.pronunciation,
        tags: tags || [],
        confidence: 0,
        lastReviewed: new Date(),
      });
    });
  });

  deckManager.saveDecks();
  console.log("Колоды успешно импортированы:", deckManager.decks);
}

// Функция для отображения колод на странице
function renderDecks() {
  const decksList = document.getElementById("decks-list");
  decksList.innerHTML = "";

  for (const deckName in deckManager.decks) {
    const deck = deckManager.decks[deckName];
    const deckElement = document.createElement("div");
    deckElement.textContent = deck.displayName;
    decksList.appendChild(deckElement);
  }

  console.log("Отображаемые колоды:", deckManager.decks);
}

// Функция для заполнения выпадающего списка колод
function populateDeckSelector() {
  const deckSelector = document.getElementById("select-deck");
  deckSelector.innerHTML = '<option value="">-- Выберите колоду --</option>';

  for (const deckName in deckManager.decks) {
    const deck = deckManager.decks[deckName];
    const option = document.createElement("option");
    option.value = deckName;
    option.textContent = deck.displayName;
    deckSelector.appendChild(option);
  }
}

// Функция для начала сессии изучения
function startStudySession(deckName) {
  const deck = deckManager.decks[deckName];
  currentDeck = deckName;
  currentCards = [...deck.cards];
  currentCardIndex = 0;
  currentFrontLanguage = deck.frontLanguage;
  currentBackLanguage = deck.backLanguage;

  if (currentCards.length === 0) {
    alert("В этой колоде нет карточек!");
    return;
  }

  document.getElementById("flashcard-display").style.display = "block";
  showCard(currentCards[currentCardIndex]);
}

// Функция для отображения текущей карточки
function showCard(card) {
  const cardFront = document.getElementById("study-card-front");
  const cardBack = document.getElementById("study-card-back");

  if (!cardFront || !cardBack) {
    console.error("Элементы study-card-front или study-card-back не найдены!");
    return;
  }

  cardFront.textContent = card && card.front ? card.front : "Текст отсутствует";

  if (card && card.back) {
    let backText = card.back;
    if (card.pronunciation) {
      backText += ` (${card.pronunciation})`;
    }
    cardBack.textContent = backText;
  } else {
    cardBack.textContent = "Текст отсутствует";
  }

  cardFront.style.display = "flex";
  cardBack.style.display = "none";

  // Обработчик клика для озвучивания текста
  cardFront.onclick = () => speakText(card.front, currentFrontLanguage);
  cardBack.onclick = () => speakText(card.back, currentBackLanguage);

  console.log("Отображаемая карточка:", card);
}

// Функция для переворачивания карточки
function flipCard() {
  const cardFront = document.getElementById("study-card-front");
  const cardBack = document.getElementById("study-card-back");

  if (cardFront.style.display === "flex") {
    cardFront.style.display = "none";
    cardBack.style.display = "flex";
  } else {
    cardFront.style.display = "flex";
    cardBack.style.display = "none";
  }
}

// Функция для перехода к следующей карточке
function nextCard(confidence) {
  if (currentCardIndex < currentCards.length - 1) {
    currentCardIndex++;
    showCard(currentCards[currentCardIndex]);
  } else {
    document.getElementById("flashcard-display").style.display = "none";
    alert("Сессия завершена!");
  }
}

// Инициализация приложения
document.addEventListener("DOMContentLoaded", () => {
  deckManager.loadDecks();
  autoImportCards().then(() => {
    populateDeckSelector();
    renderDecks();
  });

  // Обработчик для кнопки начала изучения
  document.getElementById("start-study").addEventListener("click", () => {
    const deckName = document.getElementById("select-deck").value;
    if (deckName) {
      startStudySession(deckName);
    } else {
      alert("Пожалуйста, выберите колоду.");
    }
  });

  // Обработчик для кнопки переворачивания карточки
  document.getElementById("flip-card").addEventListener("click", flipCard);

  // Обработчики для кнопок уверенности
  document.querySelectorAll("#confidence-buttons button").forEach(button => {
    button.addEventListener("click", () => {
      const confidence = parseInt(button.getAttribute("data-confidence"));
      nextCard(confidence);
    });
  });

  // Обработчик для кнопки следующей карточки
  document.getElementById("next-card").addEventListener("click", () => {
    nextCard();
  });
});
