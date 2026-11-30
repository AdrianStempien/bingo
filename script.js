/* ============================================================
   Bingo Zajęć Grupy The Rojbers — logika aplikacji
   ------------------------------------------------------------
   EDYCJA:
   - Wszystkie możliwe pola są w tablicy BINGO_ITEMS poniżej.
     Dodawaj, usuwaj i zmieniaj wpisy swobodnie.
   - Każda gra losuje BOARD_SIZE pól z puli i tasuje je na planszy
     (domyślnie 25 pól = klasyczne bingo 5×5).
   - Postęp zapisuje się w localStorage po TEKSTACH pól,
     więc przetrwa odświeżenie strony.
   - Wylosowana plansza też jest zapisywana w localStorage — odświeżenie
     lub ponowne wejście na stronę pokazuje tę samą planszę.
   - Przycisk „Przelosuj planszę” losuje nową planszę i czyści postęp.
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
  { text: "NA SALE" },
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
  { text: "Bliźniaczki wymyślają nowe ruchy, bo nie wiedzą, co dalej" },
  { text: "Choreo turniejowe z Sobkiem" },
  { text: "20 minut rozgrzewki" },
  { text: "Dancehall" },
  { text: "Sami robicie choreo" },
  { text: "Freestyle" },
  { text: "Deseczka" },
  { text: "„FULL OUT”" },
  { text: "„Nie bójcie się używać ciała”" },
  { text: "Random wspomnienia trenera" },
  { text: "Trener dumny z zajęć" },
  { text: "Rozjebanie lustra" },
  { text: "Buty zmienne" },
  { text: "„Przecież były filmiki”" },
  { text: "Pani Ola na zajęciach" },
  { text: "Random ah tik toki" },
  { text: "Nieistniejące bity" },
  { text: "„Ostatni raz” (jeszcze 3)" },
  { text: "Random zmiana miejsc" },
  { text: "„Tego nam nie ogarniecie”" },
  { text: "„NIŻEJ”" },
  { text: "„Idź otwórz drzwi, bo jest gorąco”" },
  { text: "„Zachowujecie się jak dzieci”" },
  { text: "„W ogóle nie ćwiczycie w domu”" },
  { text: "Trening w weekend" },
  { text: "Porównywanie do innej grupy" },
  { text: "„Nie opieramy się o lustro”" },
  // Pole darmowe — zawsze trafia do środka planszy, nie jest losowane.
  { text: "DARMOWE POLE", free: true }
];

// Ile pól trafia na planszę w jednej grze.
// 25 = klasyczne bingo 5×5 z wykrywaniem linii.
const BOARD_SIZE = 25;
const GRID_SIZE = Math.round(Math.sqrt(BOARD_SIZE));

// Klucz localStorage — zmień, jeśli chcesz „resetować” postęp starą wersją.
const STORAGE_KEY = "rojbersBingoV3";
// Klucz localStorage dla wylosowanej planszy (lista tekstów pól).
const BOARD_STORAGE_KEY = "rojbersBingoBoardV1";

const board = document.getElementById("bingoBoard");
const resetButton = document.getElementById("resetButton");
const rerollButton = document.getElementById("rerollButton");
const progressLabel = document.getElementById("progressLabel");
const winOverlay = document.getElementById("winOverlay");
const winAgainButton = document.getElementById("winAgainButton");
const winContinueButton = document.getElementById("winContinueButton");

// Tasowanie tablicy (Fisher–Yates).
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// Losowanie planszy: z puli bez pól darmowych bierzemy
// BOARD_SIZE - (liczba pól darmowych) pozycji, a pola darmowe
// wstawiamy zawsze w środek (dla 5×5 to indeks 12).
function dealBoard() {
  const freeItems = BINGO_ITEMS.filter((i) => i.free);
  const normalItems = BINGO_ITEMS.filter((i) => !i.free);

  const spots = BOARD_SIZE - freeItems.length;
  const dealt = shuffle([...normalItems]).slice(0, spots);

  // Rozstawiamy pola darmowe równomiernie — dla 1 pola to środek.
  const board = [...dealt];
  freeItems.forEach((item, k) => {
    const pos = Math.floor(((k + 1) * (board.length + 1)) / (freeItems.length + 1));
    board.splice(Math.min(pos, board.length), 0, item);
  });

  return board;
}

// Zapis planszy jako teksty pól, żeby odświeżenie strony nie losowało nowej.
function saveBoard() {
  try {
    localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(boardItems.map((i) => i.text)));
  } catch (e) {
    // Brak dostępu do localStorage — plansza działa, ale nie przetrwa odświeżenia.
  }
}

// Wczytanie zapisanej planszy. Jeśli zapisu brak lub pola w BINGO_ITEMS
// zostały zmienione, zwracamy null i losujemy nową planszę.
function loadBoard() {
  try {
    const saved = JSON.parse(localStorage.getItem(BOARD_STORAGE_KEY));
    if (!Array.isArray(saved) || saved.length !== BOARD_SIZE) return null;
    const byText = new Map(BINGO_ITEMS.map((i) => [i.text, i]));
    const items = saved.map((t) => byText.get(t));
    if (items.some((i) => !i) || new Set(saved).size !== saved.length) return null;
    return items;
  } catch (e) {
    return null;
  }
}

let boardItems = loadBoard();
if (!boardItems) {
  boardItems = dealBoard();
  saveBoard();
}

// Ładujemy zapisane zaznaczenia (teksty pól) — dotyczy tylko pól
// obecnych na wylosowanej planszy.
function loadCompleted() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) {
      const onBoard = new Set(boardItems.map((i) => i.text));
      const valid = saved.filter(
        (t) => typeof t === "string" && onBoard.has(t) && !boardItems.find((i) => i.text === t)?.free
      );
      return new Set(valid);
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

// Zapisywanie stanu do localStorage (jako teksty pól — odporne na tasowanie).
function saveCompleted() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
}

// Czy pole jest wypełnione? (zaznaczone lub darmowe)
function isFilled(index) {
  const item = boardItems[index];
  return completed.has(item.text) || !!item.free;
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
    cell.setAttribute("aria-pressed", completed.has(item.text) ? "true" : "false");
    if (completed.has(item.text)) cell.classList.add("done");
  }

  const check = document.createElement("span");
  check.className = "check";
  check.textContent = "✔";

  const label = document.createElement("span");
  label.className = "cell-text";
  label.textContent = item.text;

  cell.appendChild(check);
  cell.appendChild(label);

  if (!item.free) {
    cell.addEventListener("click", () => {
      // Odznaczenie = klika ponownie na zaznaczone pole.
      if (completed.has(item.text)) {
        completed.delete(item.text);
      } else {
        completed.add(item.text);
      }
      cell.classList.toggle("done");
      cell.classList.add("pop");
      cell.setAttribute("aria-pressed", completed.has(item.text) ? "true" : "false");
      setTimeout(() => cell.classList.remove("pop"), 320);
      saveCompleted();
      updateProgress();
      checkWin();
    });
  }

  return cell;
}

// Rysowanie planszy z aktualnie wylosowanych pól.
function renderBoard() {
  board.innerHTML = "";
  boardItems.forEach((item, index) => {
    board.appendChild(createCell(index, item));
  });
}

// Sprawdzanie wygranej: pełna linia (wiersz, kolumna lub przekątna).
function checkWin() {
  if (hasWon || winsDisabled) return;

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
  const total = boardItems.filter((i) => !i.free).length;
  progressLabel.textContent = `Zaznaczono: ${completed.size} / ${total}`;
}

// Reset — czyszczymy zaznaczenia i zapis (darmowe pole zostaje).
// Plansza pozostaje ta sama.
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

// „Przelosuj planszę” — nowa losowa plansza i czysty postęp.
rerollButton.addEventListener("click", () => {
  boardItems = dealBoard();
  saveBoard();
  completed = new Set();
  hasWon = false;
  winsDisabled = false;
  localStorage.removeItem(STORAGE_KEY);
  renderBoard();
  hideWin();
  updateProgress();
});

resetButton.addEventListener("click", resetGame);

renderBoard();
updateProgress();

// Jeśli po załadowaniu strona już ma wygraną linię (np. zapisany postęp),
// pokażemy ekran wygranej po krótkiej chwili.
setTimeout(() => {
  if (completed.size > 0) checkWin();
}, 400);
