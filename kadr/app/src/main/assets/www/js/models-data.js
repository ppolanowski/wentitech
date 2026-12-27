// Stan na grudzień 2026, zebrany z dokumentacji producentów i niezależnych rankingów (źródła w README).
export const MODELSDB = {
  gpt: { n: 'ChatGPT Images 2.6', d: 'Najwyżej lub prawie najwyżej w ogólnych rankingach obrazu. Dobrze rozumie długi opis i poprawki w rozmowie. Pozwala zapisać postać jako stałą referencję.', how: 'dołącz szary kadr i arkusz postaci, wklej prompt „ChatGPT”, poprawiaj po jednej rzeczy.', warn: 'proporcje 2,39:1 nazwij wprost, inaczej wróci do kwadratu lub 3:2.' },
  gemini: { n: 'Gemini (Nano Banana)', d: 'Według przewodnika Google przyjmuje do 14 obrazów referencyjnych naraz, zna format 21:9 i daje wynik do 4K. Mocny w edycji: „zmień tylko światło”.', how: 'napisz, czym jest każdy obraz: „Image 1 to kompozycja, Image 2 to twarz”.', warn: 'dopisek „4K” w tekście nie zmienia rozdzielczości, robi to ustawienie.' },
  mj: { n: 'Midjourney V9', d: 'Od 9 grudnia 2026 wersja domyślna. Najlepsze miejsce na szukanie nastroju: kolor, faktura, klimat, zanim wiesz, czego chcesz.', how: 'zrób 8 obrazów bez kadru, wybierz jeden i użyj go jako referencji stylu (--sref) albo zanieś do ChatGPT lub Gemini.', warn: 'słabiej trzyma dokładną kompozycję. Parametry sprawdź w docs.midjourney.com, zmieniają się co wersję.' },
  flux: { n: 'FLUX lub Qwen Image', d: 'Modele z otwartymi wagami. Można je uruchomić u siebie i sterować głębią oraz pozą. Najwięcej kontroli, najwięcej nauki.', how: 'ComfyUI, szary kadr jako mapa głębi lub krawędzi, prompt „FLUX i inne”.', warn: 'licencje różnią się między wersjami. Przed użyciem komercyjnym przeczytaj konkretną.' },
  kling: { n: 'Kling Image', d: 'W testach blogowych chwalony za filmową inscenizację: umotywowane światło i zachowanie obiektywu.', how: 'dobry trzeci zawodnik w teście, gdy dwa pierwsze dają plakat.', warn: 'zdarza mu się dopisać szyldy i napisy, o które nikt nie prosił.' },
  runway: { n: 'Runway', d: 'Do ożywienia kadru, gdy ujęć ma być kilka i mają do siebie pasować.', how: 'gotowy obraz jako pierwsza klatka, prompt „Ruch”.', warn: 'zacznij od pięciu sekund i jednego gestu.' },
  klingv: { n: 'Kling (wideo)', d: 'Do pojedynczego ujęcia z trudniejszym ruchem ciała.', how: 'obraz jako pierwsza klatka, jeden ciągły ruch.', warn: '' },
  ltx: { n: 'LTX Studio', d: 'Cały storyboard w jednym miejscu: sceny, stałe postacie, sterowanie kamerą.', how: 'gdy masz listę ujęć i chcesz pokazać sekwencję, nie jeden obraz.', warn: 'opisy w sieci to głównie materiały producentów. Sprawdź wersję próbną.' },
  boarder: { n: 'Storyboarder.ai', d: 'Czyta scenariusz i sam rozpisuje ujęcia, ma obrót kamery w 3D.', how: 'zaimportuj scenariusz wyeksportowany z tej aplikacji.', warn: 'recenzje wspominają o zmieniającym się wyglądzie postaci.' },
};
export const NEEDS = [
  ['kadr', 'Dokładny kadr', ['gpt', 'gemini'], 'Oba przyjmują szary kadr jako wzór kompozycji. Różnice między nimi zmieniają się co kilka tygodni, więc zrób test niżej.'],
  ['nastroj', 'Szukam nastroju', ['mj', 'kling'], 'Tu nie wysyłaj szarego kadru. Szukaj koloru i faktury, kompozycja przyjdzie później.'],
  ['twarz', 'Ta sama twarz', ['gemini', 'gpt'], 'Najpierw zrób arkusz postaci. Potem dołączaj go do każdego promptu.'],
  ['poprawka', 'Poprawka fragmentu', ['gpt', 'gemini'], 'Zaczynaj zdanie od „zmień tylko”. Resztę każ zostawić.'],
  ['kontrola', 'Pełna kontrola', ['flux', 'gemini'], 'Droga dla cierpliwych, z komputerem i kartą graficzną albo z usługą w chmurze.'],
  ['ruch', 'Ożywić kadr', ['runway', 'klingv'], 'Ruch pokaże operatorowi tempo. Kompozycję ustal wcześniej na obrazie.'],
  ['plansza', 'Cały storyboard', ['ltx', 'boarder'], 'Najpierw zrób tu listę ujęć. Bez niej storyboard z AI wygląda ładnie i nic nie opowiada.'],
];
