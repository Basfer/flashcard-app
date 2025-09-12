// Инициализация менеджера колод
const deckManager = new DeckManager();
let currentDeck = null;
let currentCardIndex = 0;
let currentCards = [];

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
  const cardFiles = ["assets/cards/russian-polski.json"];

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

  console.log("Загруженные данные:", jsonData);

  jsonData.decks.forEach((deckData) => {
    const { name, cards, tags } = deckData;
    if (!deckManager.decks[name]) {
      deckManager.addDeck(name);
    }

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

  console.log("Колоды успешно импортированы:", deckManager.decks);
}

// Функция для отображения колод на странице
function renderDecks() {
  const decksList = document.getElementById("decks-list");
  decksList.innerHTML = "";

  for (const deckName in deckManager.decks) {
    const deckElement = document.createElement("div");
    deckElement.textContent = deckName;
    decksList.appendChild(deckElement);
  }

  console.log("Отображаемые колоды:", deckManager.decks);
}

// Функция для заполнения выпадающего списка колод
function populateDeckSelector() {
  const deckSelector = document.getElementById("select-deck");
  deckSelector.innerHTML = '<option value="">-- Выберите колоду --</option>';

  for (const deckName in deckManager.decks) {
    const option = document.createElement("option");
    option.value = deckName;
    option.textContent = deckName;
    deckSelector.appendChild(option);
  }
}

// Функция для начала сессии изучения
function startStudySession(deckName) {
  currentDeck = deckName;
  currentCards = deckManager.decks[deckName] ? [...deckManager.decks[deckName]] : [];
  currentCardIndex = 0;

  if (currentCards.length === 0) {
    alert("В этой колоде нет карточек!");
    return;
  }

  document.getElementById("flashcard-display").style.display = "block";
  showCard(currentCards[currentCardIndex]);
}

// Функция озвучивания текста через Puter.js
async function speakText(text, lang = "ru-RU", voice="Maxim") {
  try {
    if (!window.puter || !puter.ai || !puter.ai.txt2speech) {
      console.error("Puter.js не загружен или API недоступно");
      return;
    }

    // генерируем речь
    const audio = await puter.ai.txt2speech(text, lang, voice);

    // воспроизводим
    await audio.play();
  } catch (err) {
    console.error("Ошибка при воспроизведении TTS:", err);
  }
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
  cardFront.onclick = () => speakText(card.front, 'ru-RU', "Maxim");
  cardBack.onclick = () => speakText(card.back, 'pl-PL', "Jacek");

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
  autoImportCards().then(() => {
    populateDeckSelector();
    renderDecks();
  });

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

const voices = window.speechSynthesis.getVoices();
console.log(voices);

const polishVoice = voices.find(voice => voice.lang.includes('pl'));
if (polishVoice) {
  console.log("Голос для польского найден:", polishVoice.name);
} else {
  console.warn("Голос для польского языка не найден.");
}