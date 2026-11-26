# 🎉 Bingo Zajęć Grupy The Rojbers

Interaktywna plansza bingo na zajęcia taneczne grupy **The Rojbers**. Idealna do wspólnego użytku na telefonach podczas prób — zaznaczacie, co akurat dzieje się na sali.

## Jak grać

1. Otwórz stronę na telefonie lub komputerze.
2. Gdy coś z listy wydarzy się na zajęciach — stuknij w pole, aby je zaznaczyć.
3. Kliknij ponownie, aby odznaczyć.
4. **Pełna linia** (wiersz, kolumna lub przekątna) = **BINGO!** 🏆
5. Po wygranej możesz kontynuować uzupełnianie planszy albo zagrać jeszcze raz.

Postęp zapisuje się automatycznie w przeglądarce (localStorage) — nie zniknie po odświeżeniu strony.

## Edycja pól

Wszystkie pola bingo są zdefiniowane w tablicy `BINGO_ITEMS` w pliku `script.js`:

```js
const BINGO_ITEMS = [
  { text: "Twoja fraza tutaj" },
  { text: "Inne zdarzenie", free: true }, // free = pole darmowe (środek)
  // ...
];
```

- Dodawaj, usuwaj i zmieniaj wpisy swobodnie — układ planszy dostosuje się automatycznie.
- `free: true` oznacza pole darmowe (domyślnie środek karty, nie można go odznaczyć).
- Wygrana liczona jest dla siatki kwadratowej (np. 25 pól = 5×5).

## Uruchomienie lokalnie

Wystarczy otworzyć plik `index.html` w przeglądarce — nie ma backendu, builda ani zależności.

## Wdrożenie na GitHub Pages

Repozytorium jest już podpięte pod GitHub Pages — strona działa pod adresem:

```
https://<twoja-nazwa>.github.io/<nazwa-repozytorium>/
```

Aby włączyć Pages ręcznie (jeśli kiedyś wyłączysz): **Settings → Pages → Deploy from a branch → `main` / root**.

## Pliki

| Plik | Opis |
|------|------|
| `index.html` | Struktura strony, tytuł, plansza, ekran wygranej |
| `style.css` | Motyw taneczny: fiolet, róż, electric blue, neonowe efekty |
| `script.js` | Lista pól, logika zaznaczania, wykrywanie wygranej, localStorage |

Made with 💜 for The Rojbers ✨
