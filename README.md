# 🎉 Bingo Zajęć Grupy The Rojbers

Interaktywna plansza bingo na zajęcia taneczne grupy **The Rojbers**. Idealna do wspólnego użytku na telefonach podczas prób — zaznaczacie, co akurat dzieje się na sali.

## Jak grać

1. Otwórz stronę na telefonie lub komputerze.
2. Gdy coś z listy wydarzy się na zajęciach — stuknij w pole, aby je zaznaczyć.
3. Kliknij ponownie, aby odznaczyć.
4. **Pełna linia** (wiersz, kolumna lub przekątna) = **BINGO!** 🏆
5. Po wygranej możesz kontynuować uzupełnianie planszy albo zagrać jeszcze raz.

Plansza jest **losowa** — przy pierwszym wejściu dobiera 25 pól z puli i tasuje je, a potem zostaje taka sama po odświeżeniu lub ponownym wejściu na stronę. Przycisk **„Przelosuj planszę”** losuje nową planszę i czyści postęp. Przycisk **„Resetuj Bingo”** zeruje zaznaczenia na tej samej planszy.

Plansza i postęp zapisują się automatycznie w przeglądarce (localStorage) — nie znikną po odświeżeniu strony.

## Edycja pól

Wszystkie pola bingo są zdefiniowane w tablicy `BINGO_ITEMS` w pliku `script.js`:

```js
const BINGO_ITEMS = [
  { text: "Twoja fraza tutaj" },
  { text: "Inne zdarzenie", free: true }, // free = pole darmowe (środek)
  // ...
];
```

- Dodawaj, usuwaj i zmieniaj wpisy swobodnie — z puli losowane jest 25 pól na planszę.
- `free: true` oznacza pole darmowe (predefiniowane jako zaznaczone, nie da się go odznaczyć) — obecnie nieużywane.

## Uruchomienie lokalnie

Wystarczy otworzyć plik `index.html` w przeglądarce — nie ma backendu, builda ani zależności.

## Wdrożenie na GitHub Pages

Repozytorium jest już podpięte pod GitHub Pages — strona działa pod adresem:

**https://adrianstempien.github.io/bingo/**

Aby włączyć Pages ręcznie (jeśli kiedyś wyłączysz): **Settings → Pages → Deploy from a branch → `main` / root**.

## Pliki

| Plik | Opis |
|------|------|
| `index.html` | Struktura strony, tytuł, plansza, ekran wygranej |
| `style.css` | Motyw taneczny: fiolet, róż, electric blue, neonowe efekty |
| `script.js` | Lista pól, logika zaznaczania, wykrywanie wygranej, localStorage |

Made with 💜 for The Rojbers ✨
