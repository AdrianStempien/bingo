/* ============================================================
   Bingo Zajęć Grupy The Rojbers — logika aplikacji
   ------------------------------------------------------------
   EDYCJA:
   - Pola bingo są zdefiniowane w tablicy BINGO_ITEMS poniżej.
     Dodaj, usuń lub zmień wpisy — plansza odświeży się automatycznie.
   - Każde pole to obiekt { text: "...", free: true/false }.
     free: true = pole "DARMOWE" (predefiniowane jako zaznaczone,
     nie można go odznaczyć — jak w klasycznym bingo).
   - Plansza układa się w siatkę 5×5, wygrana = pełna linia
     (wiersz, kolumna lub przekątna).
   - Postęp zapisuje się w localStorage przeglądarki.
   ============================================================ */

const BINGO_ITEMS = [
  { text: "Bliźniaczki się pokłócą" },
  { text: "Nie staramy się, to przez nas jest chujnia" },
  { text: "Nie słuchamy" },
  { text: "Musimy się pospieszyć, bo nie mamy czasu" },
  { text: "Nie więcej niż 4 nowe kroki" },
  { text: "Ogarniemy to kiedy indziej" },
  { text: "Kto nie umie, to nie umie, trudno" },
  { text: "NIE POJEDZIEMY NA TURNIEJU, BO MAMY WSZYSTKO W DUPIE" },
  { text: "Musicie wszyscy chodzić na zajęcia, bo jak mamy zrobić ustawienia?" },
  { text: "Losowa zmiana choreografii" },
  { text: "Wypierdolenie wszystkiego, co zrobiłyśmy, i zaczęcie od nowa" },
  { text: "„Zatańczcie jeszcze raz, bo chcę zobaczyć”" },
  { text: "NA SALE", free: true }, // pole darmowe (środek karty)
  { text: "„Mocniej musicie tam wejść”" },
  { text: "„RĘCĘ”" },
  { text: "„GŁOWA”" },
  { text: "„NOGI”" },
  { text: "„Jak to nie zdążysz” — po czym próbują pokazać, że się da, i się nie da" },
  { text: "„Bo ja za niska jestem, żeby tak nagrywać”" },
  { text: "„Dajcie nam chwilkę, musimy zobaczyć, jak to jest w muzyce”" },
  { text: "„W ogóle nie trzymacie ustawień”" },
  { text: "„TRZYMAJCIE LINIE, KRZYWO JEST”" },
  { text: "„Te doły jakby wyczyścić, to by dobrze wyglądały”" },
  { text: "Sobek losowo przychodzi, wygląda, jakby się zastanawiał, nic nie mówi i wychodzi" },
  { text: "Bliźniaczki wymyślają nowe ruchy, bo nie wiedzą, co dalej" }
];

// Klucz localStorage — zmień, jeśli chcesz „resetować” postęp starą wersją.
const STORAGE_KEY = "rojbersBingoV2";

// Rozmiar siatki: dla 25 pól to klasyczne 5×5.
const GRID_SIZE = Math.round(Math.sqrt(BINGO_ITEMS.length));
const isSquareGrid = GRID_SIZE * GRID_SIZE === BINGO_ITEMS.length;

const board = document.getElementById("bingoBoard");
const resetButton = document.getElementById("resetButton");
const progressLabel = document.getElementById("progressLabel");
const winOverlay = document.getElementById("winOverlay");
const winAgainButton = document.getElementById("winAgainButton");
const winContinueButton = document.getElementById("winContinueButton");

// Ładujemy zapisane zaznaczenia (jeśli istnieją i pasują do liczby pól).
function loadCompleted() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) {
      // Tylko indeksy odpowiadające obecnym polom i nie-darmowym.
      return new Set(
        saved.filter((i) => Number.isInteger(i) && i >= 0 && i < BINGO_ITEMS.length && !BINGO_ITEMS[i].free)
      );
    }
  } catch (e) {
    // Uszkodzony zapis — ignorujemy i zaczynamy od zera.
  }
  return new Set();
}

let completed = loadCompleted();
let hasWon = false;
// Po naciśnięciu „Kontynuuj” nie pokazujemy już ekranu wygranej
// aż do zresetowania planszy.
let winsDisabled = false;

// Zapisywanie stanu do localStorage.
function saveCompleted() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
}

// Czy pole jest wypełnione? (zaznaczone lub darmowe)
function isFilled(index) {
  return completed.has(index) || !!BINGO_ITEMS[index].free;
}

// Tworzenie pojedynczej karty bingo.
function createCell(index, item) {
  const cell = document.createElement("button");
  cell.type = "button";
  cell.className = "cell";
  cell.dataset.index = index;

  if (item.free) {
    // Pole darmowe: zawsze zaznaczone, bez możliwości odznaczenia.
    cell.classList.add("done", "free");
    cell.disabled = true;
    cell.setAttribute("aria-label", `${item.text} — pole darmowe`);
  } else {
    cell.setAttribute("aria-pressed", completed.has(index) ? "true" : "false");
    if (completed.has(index)) cell.classList.add("done");
  }

  const check = document.createElement("span");
  check.className = "check";
  check.textContent = item.free ? "FREE" : "✔";

  const label = document.createElement("span");
  label.className = "cell-text";
  label.textContent = item.text;

  cell.appendChild(check);
  cell.appendChild(label);

  if (!item.free) {
    cell.addEventListener("click", () => {
      // Odznaczenie = klika ponownie na zaznaczone pole.
      if (completed.has(index)) {
        completed.delete(index);
      } else {
        completed.add(index);
      }
      cell.classList.toggle("done");
      cell.classList.add("pop");
      cell.setAttribute("aria-pressed", completed.has(index) ? "true" : "false");
      setTimeout(() => cell.classList.remove("pop"), 320);
      saveCompleted();
      updateProgress();
      checkWin();
    });
  }

  return cell;
}

// Rysowanie planszy na podstawie tablicy BINGO_ITEMS.
BINGO_ITEMS.forEach((item, index) => {
  board.appendChild(createCell(index, item));
});

// Sprawdzanie wygranej: pełna linia (wiersz, kolumna lub przekątna).
function checkWin() {
  if (hasWon || winsDisabled || !isSquareGrid) return;

  const lines = [];

  // Wiersze
  for (let r = 0; r < GRID_SIZE; r++) {
    lines.push(Array.from({ length: GRID_SIZE }, (_, c) => r * GRID_SIZE + c));
  }
  // Kolumny
  for (let c = 0; c < GRID_SIZE; c++) {
    lines.push(Array.from({ length: GRID_SIZE }, (_, r) => r * GRID_SIZE + c));
  }
  // Przekątne
  lines.push(Array.from({ length: GRID_SIZE }, (_, i) => i * GRID_SIZE + i));
  lines.push(Array.from({ length: GRID_SIZE }, (_, i) => i * GRID_SIZE + (GRID_SIZE - 1 - i)));

  const won = lines.some((line) => line.every(isFilled));
  if (won) {
    hasWon = true;
    showWin();
  }
}

// Wyświetlanie ekranu wygranej + konfetti.
function showWin() {
  const confetti = document.getElementById("confetti");
  confetti.innerHTML = "";
  const colors = ["#ff2ea6", "#7b2ff7", "#00c6ff", "#ffd166", "#7CFC00"];

  for (let i = 0; i < 90; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = Math.random() * 100 + "%";
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.animationDelay = Math.random() * 2.5 + "s";
    piece.style.animationDuration = 2.5 + Math.random() * 2 + "s";
    piece.style.transform = `rotate(${Math.random() * 360}deg)`;
    confetti.appendChild(piece);
  }

  winOverlay.classList.add("visible");
}

// Ukrycie ekranu wygranej.
function hideWin() {
  winOverlay.classList.remove("visible");
  document.getElementById("confetti").innerHTML = "";
}

// „Kontynuuj” — zamykamy ekran, zostawiamy postęp i wyłączamy
// kolejne ekrany wygranej aż do resetu planszy.
winContinueButton.addEventListener("click", () => {
  hasWon = false;
  winsDisabled = true;
  hideWin();
});

// „Zagraj jeszcze raz” — reset i zamknięcie ekranu.
winAgainButton.addEventListener("click", () => {
  resetGame();
});

function updateProgress() {
  const total = BINGO_ITEMS.length - BINGO_ITEMS.filter((i) => i.free).length;
  progressLabel.textContent = `Zaznaczono: ${completed.size} / ${total}`;
}

// Reset — czyszczamy zaznaczenia i zapis (darmowe pole zostaje).
function resetGame() {
  completed.clear();
  document.querySelectorAll(".cell.done:not(.free)").forEach((cell) => {
    cell.classList.remove("done");
    cell.setAttribute("aria-pressed", "false");
  });
  hasWon = false;
  winsDisabled = false;
  localStorage.removeItem(STORAGE_KEY);
  hideWin();
  updateProgress();
}

resetButton.addEventListener("click", resetGame);

updateProgress();

// Jeśli po załadowaniu strona już ma wygraną linię (np. zapisany postęp),
p// pokażemy ekran wygranej po krótkiej chwili.
setTimeout(() => {
  if (completed.size > 0) checkWin();
}, 400);
