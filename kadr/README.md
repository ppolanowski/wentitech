# Kadr

Aplikacja na Androida do pisania scenariuszy, połączona z interaktywnym poradnikiem i wizjerem do planowania kadrów. Działa bez internetu i bez konta. Teksty zostają na telefonie.

## Co jest w środku

- **Pisanie**: format scenariuszowy, podpowiedzi postaci i miejsc, sprint, hak na jutro, migawki. Eksport do PDF, Fountain i FDX (Final Draft), import Fountain, FDX i zwykłego tekstu.
- **Tablica**: karty scen do przestawiania, z tekstem, który idzie za kartą.
- **Poradnik**: 16 rozdziałów, 91 krótkich kroków z ćwiczeniami, które zapisują się w Twoim projekcie, i rozbiórki sześciu seriali.
- **Blokady**: 16 konkretnych sytuacji. Najpierw ruch bez AI, potem prompt z danymi projektu.
- **Laboratorium kadru**: wizjer 3D z prawdziwą geometrią obiektywów, prompty dla GPT Image, Nano Banana, Midjourney i Flux, porównanie z wynikiem AI oraz PDF dla operatora.

## Instalacja na telefonie (Android 10 lub nowszy)

1. Otwórz **Actions → Kadr (Android)**, wybierz ostatni zielony przebieg i pobierz `Kadr-APK`.
2. Rozpakuj zip i otwórz `Kadr.apk` na telefonie.
3. Zezwól na instalację z tego źródła, gdy Android zapyta.

APK jest podpisany kluczem testowym z repozytorium, żeby kolejne wersje instalowały się jedna na drugą. Klucz jest publiczny: instaluj tylko pliki pobrane stąd, a do Google Play utwórz własny klucz.

## Praca z kodem

```
npm test                 # silnik scenariusza
npm run podglad          # aplikacja pod http://localhost:8123
node tests/app.e2e.cjs   # test w przeglądarce, wymaga podglądu i Playwrighta
node tests/hold.e2e.cjs  # przytrzymywanie: opisy i usuwanie projektu
node tests/map.e2e.cjs   # podgląd całego dokumentu, szukanie i zamiana
./gradlew assembleDebug  # APK, wymaga Android SDK 36
node tests/phone.cjs     # test APK na emulatorze; czyści dane Kadru na urządzeniu
```

Cała aplikacja leży w `app/src/main/assets/www` jako zwykłe moduły JS, bez kroku budowania. `app/src/main/java` to powłoka: pliki, udostępnianie, powiadomienia, schowek.

Nowe modele obrazu dopisuje się w `js/models-data.js`, a kształt promptu w `js/lab-data.js`.

## Skąd wiedza o modelach (stan: grudzień 2026)

Żaden ranking nie ma kategorii „kadr filmowy”, więc wybór w aplikacji to wniosek z rankingów ogólnych i dokumentacji, a nie zmierzony wynik.

- [Artificial Analysis: ranking obrazów](https://artificialanalysis.ai/image/leaderboard/text-to-image)
- [Arena: ranking obrazów](https://arena.ai/leaderboard/image/text-to-image)
- [OpenAI: Images 2.6](https://x.com/OpenAI/status/2118124966055223755)
- [Google: przewodnik po promptach Nano Banana](https://cloud.google.com/blog/products/ai-machine-learning/ultimate-prompting-guide-for-nano-banana-2026)
- [Midjourney: wersje](https://docs.midjourney.com/hc/en-us/articles/32199405667853-Version)
- [Kling i Seedream](https://wiro.ai/blog/kling-v4-vs-seedream-5-5/)
- [Luma: generatory storyboardów](https://lumalabs.ai/news/ai-storyboard-generators)

## Skąd wiedza o pisaniu i nawykach

- Breaking Bad: [No Film School](https://nofilmschool.com/how-did-vince-gilligan-wrote-breaking-bad), [NPR](https://www.npr.org/2013/10/03/228813142/breaking-bad-writers-this-is-it-theres-no-more)
- The Office: [Cheat Sheet](https://www.cheatsheet.com/news/the-office-showrunners-used-candy-bag-get-ideas-important-scenes.html)
- Mr. Robot: [Slate](https://slate.com/culture/2015/09/mr-robot-s-visually-striking-cinematography.html)
- Pluribus: [TheWrap](https://www.thewrap.com/pluribus-vince-gilligan-marshall-adams-cinematography-interview/), [FilmSpeak](https://filmspeak.net/interviews/2025/12/20/pluribus-cinematographer-marshall-adams-on-designing-the-look-of-the-unique-alien-series)
- Altered Carbon: [Den of Geek](https://www.denofgeek.com/tv/how-altered-carbon-made-it-to-netflix/)
- Siła woli: [replikacja badań nad wyczerpaniem ego](https://pubmed.ncbi.nlm.nih.gov/27474142)
- Plany „jeśli, to”: [National Cancer Institute](https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions)
- Czas powstawania nawyku: [UCL](https://www.ucl.ac.uk/news/2009/aug/how-long-does-it-take-form-habit)
- AI a oryginalność tekstów: [Doshi i Hauser](https://pubmed.ncbi.nlm.nih.gov/38996021/)
- Prawa autorskie a AI: [Authors Guild](https://authorsguild.org/news/us-copyright-office-ai-report-part-2-what-authors-should-know/)

Rozbiórki seriali to krótkie analizy na potrzeby nauki. Aplikacja nie zawiera scenariuszy ani zdjęć z tych produkcji i nie jest z nimi powiązana.

## Licencje

Courier Prime i Instrument Sans: SIL Open Font License 1.1. three.js: MIT (`vendor/THREE-LICENSE.txt`).
