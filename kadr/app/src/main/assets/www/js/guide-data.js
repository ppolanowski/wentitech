// Poradnik: każdy rozdział to kilka krótkich kroków. try = ćwiczenie z guide.js.
const T = (t, ...b) => ({ k: 'text', t, b });
const TRY = (c, t, ...b) => ({ k: 'try', c, t, b });
const TRAP = (t, b, when, then) => ({ k: 'trap', t, b: [b], when, then });
const P = (...ids) => ({ k: 'prompt', ids });
const GO = (t, b, to, label) => ({ k: 'go', t, b: [b], to, label });

export const PARTS = [['Ty', ['start']], ['Historia', ['obietnica', 'postac', 'wiec-ale', 'odcinek', 'legendy']], ['Strona', ['scena', 'dialog', 'wstyd', 'wiedza', 'swiat']], ['Obraz', ['obrazem', 'model', 'operator']], ['Całość', ['poprawki', 'ai']]];

export const GUIDE = {
  start: { t: 'Najpierw zaprojektuj siebie', p: 'Nie potrzebujesz więcej silnej woli. Potrzebujesz mniej okazji, żeby jej używać.', m: 6, s: [
    T('Scenariusze przegrywają z lodówką', 'Większość scenariuszy nie ginie przez zły drugi akt. Giną we wtorek o 21:40, kiedy ktoś zmęczony siada na chwilę z telefonem.', 'Przez lata mówiono, że wola to bak, który się opróżnia. Gdy 23 laboratoria sprawdziły to razem w 2016 roku na ponad dwóch tysiącach osób, efekt wyszedł bliski zera. Badacze wciąż się o to spierają, ale wniosek dla piszącego jest wygodny: nie planuj wokół heroizmu. Planuj wokół otoczenia.'),
    T('Pętla: sygnał, ruch, nagroda', 'Nawyk uruchamia się od sygnału, nie od decyzji. Kawa stoi na stole, więc siadasz. Siadasz, więc otwierasz scenę. Piszesz, więc możesz odhaczyć dzień i zamknąć laptop bez poczucia winy.', 'Dlatego Twój sygnał ma być czymś, co i tak robisz codziennie. Nie „wieczorem”, tylko „kiedy odstawię kubek po kolacji”.'),
    T('Plan jeśli–to działa lepiej niż postanowienie', 'W metaanalizie 94 badań (Gollwitzer i Sheeran) ludzie, którzy z góry ustalili „jeśli zdarzy się X, zrobię Y”, realizowali cele wyraźnie częściej. Efekt był średni do dużego, d = 0,65.', 'Mechanizm jest prosty: decyzja zapada wcześniej, na spokojnie. W trudnej chwili już tylko wykonujesz.'),
    TRY('plan', 'Ułóż swój plan', 'Minimum ma być śmiesznie małe. Jedna kwestia. W dobry dzień i tak napiszesz więcej, a w zły dzień nie zerwiesz pętli.'),
    TRAP('Jeden opuszczony dzień', 'W badaniu Phillippy Lally nawyk utrwalał się średnio 66 dni, ale u różnych osób od 18 do 254. Pojedyncze potknięcie nie miało znaczenia. Szkodziła dopiero nieregularność. Dlatego aplikacja nie pokazuje zerwanej serii, tylko pyta o następny ruch.', 'wypadnie mi dzień', 'następnego dnia robię samo minimum, jedną kwestię, i na tym mogę skończyć'),
    T('Zostaw sobie hak', 'Kończ sesję wtedy, gdy wiesz, co będzie dalej. Hemingway mówił, że przerywa pisanie właśnie w takim miejscu.', 'Dlatego po każdej sesji aplikacja prosi o jedno zdanie: co się teraz wydarzy? Jutro zobaczysz je jako pierwsze. Zaczniesz od odpowiedzi, nie od pustej strony.'),
    GO('Zrób to teraz', 'Uruchom sesję na 5 minut. Nie musi być dobra. Ma się odbyć.', 'sprint', 'Pisz przez 5 minut'),
  ] },
  obietnica: { t: 'Obietnica w jednym zdaniu', p: 'Jeśli nie da się tego opowiedzieć w windzie, na 60 stronach też się nie da.', m: 7, s: [
    T('Nauczyciel chemii gotuje metamfetaminę', 'Vince Gilligan sprzedawał „Breaking Bad” jako przemianę: Mr. Chips zmienia się w Scarface’a. Łagodny nauczyciel w gangstera. W tym zdaniu jest człowiek, kierunek i ironia. Resztę pięciu sezonów można było z niego wyprowadzić.', 'Zwróć uwagę, czego tam nie ma: tematu. „To serial o moralności” nie każe nikomu oglądać następnego odcinka.'),
    T('Cztery części, które muszą się gryźć', 'Kto: jedna cecha, która ma znaczenie w tej historii. Czego chce: coś, co da się sfilmować. Co stoi na drodze: siła, która też czegoś chce. Co straci: cena, której nie da się oddać.', 'Piąta część to ironia. Dlaczego akurat ta osoba jest najgorszą możliwą do tego zadania? Najbardziej nieszczęśliwa kobieta na Ziemi musi uratować świat przed szczęściem. To „Pluribus” i nie trzeba nic dodawać.'),
    TRY('logline', 'Zbuduj swoje zdanie', 'Wpisz, co wiesz. Zdanie ułoży się samo, a potem je popraw, żeby brzmiało jak Twoje.'),
    TRAP('Pomysł nigdy nie jest gotowy', 'Szlifowanie logline’u bywa eleganckim sposobem na niepisanie. Zdanie ma wskazać kierunek, nie wygrać konkursu.', 'trzeci raz poprawiam to samo zdanie', 'zapisuję je z dopiskiem „na razie” i piszę pierwszą scenę'),
    P('logline-test', 'wywiad', 'silnik'),
  ] },
  postac: { t: 'Postać to sprzeczność pod ciśnieniem', p: 'Nie pytaj, jaka jest. Pytaj, co zrobi, gdy nie będzie miała dobrego wyjścia.', m: 8, s: [
    T('Pytanie, które wisiało nad tablicą', 'Scenarzyści „Breaking Bad” pracowali na kartach przypiętych do korkowej tablicy i w kółko wracali do jednego pytania: gdzie jest teraz głowa Walta?', 'To pytanie chroni przed najczęstszym błędem: postać robi coś, bo scenariusz tego potrzebuje. Widz czuje to natychmiast, nawet jeśli nie umie tego nazwać.'),
    T('Chce, potrzebuje, kłamie', 'Chce: cel, który postać umie nazwać. Potrzebuje: to, czego nie umie. Kłamie: przekonanie, które trzyma ją w pionie i które ją niszczy.', 'Walter chce zabezpieczyć rodzinę. Potrzebuje przyznać, że robi to dla siebie. Między tymi dwoma zdaniami mieści się cały serial. Jimmy McGill chce uznania brata. Potrzebuje przestać o nie grać. Michael Scott chce być kochany przez wszystkich. Potrzebuje jednej osoby, która zostanie.'),
    TRY('postac', 'Zbuduj postać', 'Wybierz dwie cechy, które nie powinny mieszkać w jednej osobie. Potem dopisz resztę. Postać zapisze się w projekcie i zasili prompty.'),
    T('Biografia nic nie znaczy, dopóki nie boli teraz', 'Nie potrzebujesz trzydziestu stron życiorysu. Potrzebujesz jednego zdarzenia z przeszłości, które każe postaci źle odczytać to, co dzieje się w tej scenie.'),
    TRAP('Bohater jest Tobą i dlatego jest nudny', 'Chronimy postacie podobne do nas. Są miłe, rozsądne i cierpią z cudzej winy. Tymczasem zapamiętujemy ludzi, którzy sami pogarszają swoją sytuację.', 'moja postać w scenie tylko reaguje', 'każę jej podjąć złą decyzję z dobrego powodu'),
    P('przesluchanie', 'glowa', 'antagonista'),
  ] },
  'wiec-ale': { t: 'Więc i ale zamiast „a potem”', p: 'Najtańszy test struktury na świecie.', m: 5, s: [
    T('Dwa słowa, które trzymają historię', 'Twórcy „South Park”, Trey Parker i Matt Stone, sprawdzają odcinki tak: jeśli między scenami da się wstawić „a potem”, jest kłopot. Ma tam pasować „więc” albo „ale”.', 'Walt ma raka, WIĘC potrzebuje pieniędzy, WIĘC gotuje, ALE nie zna nikogo, kto to sprzeda, WIĘC szantażuje dawnego ucznia. Każda scena jest rachunkiem za poprzednią.'),
    TRY('lancuch', 'Ułóż łańcuch', 'Wpisz pięć zdarzeń i wybierz łącznik. Zobaczysz, gdzie historia tylko się toczy. Gotowy łańcuch zamienisz na karty scen w projekcie.'),
    T('Karta ma być mała', 'Scena, której nie da się streścić na karcie 7 × 12 cm, zwykle jest dwiema scenami albo żadną. Tablica w tej aplikacji działa tak samo: jedna karta, jedno zdarzenie, jeden zwrot, jeden łącznik.'),
    TRAP('Środek się zapada', 'Zwykle dlatego, że bohater ma za dużo wyjść. Scenarzyści Gilligana lubili zapędzać Walta w róg, z którego sami jeszcze nie znali wyjścia. Karabin w bagażniku z początku piątego sezonu pokazali, zanim wiedzieli, do czego posłuży.', 'nie wiem, co dalej', 'zabieram bohaterowi najłatwiejsze wyjście i pytam, gdzie jest teraz jego głowa'),
    P('wiec-ale', 'rog'), GO('Otwórz tablicę', 'Przestaw jedną kartę i sprawdź, czy łączniki nadal pasują.', 'tablica', 'Przejdź do tablicy'),
  ] },
  odcinek: { t: 'Odcinek ma kształt', p: 'Teaser stawia pytanie. Akty podnoszą cenę odpowiedzi.', m: 7, s: [
    T('Najpierw pytanie, potem czołówka', 'Pilot „Breaking Bad” zaczyna się od spodni lecących z nieba, kampera pędzącego przez pustynię i mężczyzny w samej bieliźnie z pistoletem w ręku. Widz ma dziesięć pytań i nie ma ani jednej informacji. Dopiero potem poznaje nauczyciela.', 'Teaser nie jest wstępem. Jest długiem, który zaciągasz u widza.'),
    TRY('krzywa', 'Dotknij odcinka', 'Sześć kształtów napięcia. To model do nauki, nie pomiar. Dotknij punktu, a zobaczysz, jaką pracę wykonuje.'),
    T('Trzy długości, trzy szkielety', 'Dramat godzinny: teaser i cztery albo pięć aktów, w sumie 50–60 stron. Każdy akt kończy się tak, że wyłączenie telewizora boli.', 'Komedia półgodzinna: krótki żart na otwarcie, dwie lub trzy linie fabularne, 22–35 stron. Pełny metraż: 90–110 stron, zwrot około jednej czwartej, połowy i trzech czwartych.', 'To rusztowanie, nie prawo. Najpierw postaw je, żeby wiedzieć, co łamiesz.'),
    T('A, B i C', 'Linia A pcha odcinek. Linia B pokazuje to samo pytanie z drugiej strony. Linia C bywa jednym żartem albo jednym spojrzeniem, które wróci za trzy odcinki. Jeśli B nie rozmawia z A, wytnij B.'),
    TRAP('Plan zamiast pisania', 'Struktura jest bezpieczna, bo nikt jeszcze nie oceni zdań. Można ją układać latami.', 'układam karty trzeci dzień z rzędu', 'biorę kartę, której boję się najbardziej, i piszę ją od środka'),
    P('teaser', 'zakonczenie'),
  ] },
  legendy: { t: 'Sześć rozbiórek', p: 'Twoje legendy rozłożone na części. Co robią, dlaczego działa i co z tego wziąć.', m: 15, s: [T('Jak oglądać, żeby się nauczyć', 'Obejrzyj odcinek dwa razy. Za drugim razem bez dźwięku. Przy każdej scenie zapisz jedno zdanie: kto chce czego i co się zmieniło. Po dwóch odcinkach zobaczysz szkielet.', 'Dalej są spoilery do wszystkich sześciu seriali.'), TRY('legendy', 'Wybierz serial')] },
  scena: { t: 'Wejdź późno, wyjdź wcześnie', p: 'Scena to zmiana. Jeśli nic się nie zmieniło, była to tylko rozmowa.', m: 7, s: [
    T('Trzy pytania przed pierwszym słowem', 'Kto czego chce w tej minucie? Dlaczego tego nie dostaje? Co jest inne na końcu?', 'Zmiana nie musi być głośna. Ktoś, kto prosił, zaczyna żądać. Ktoś, kto kłamał, orientuje się, że druga strona wie.'),
    TRY('ciecie', 'Przytnij scenę', 'Dotknij linijek, które można wyrzucić. Zostaw tylko to, bez czego scena przestaje istnieć.'),
    T('Taktyki, nie nastroje', 'Aktor nie zagra „smutku”. Zagra: prosi, żartuje, straszy, chwali, milknie, wychodzi. Kiedy jedna taktyka zawodzi, postać sięga po następną. Zmiana taktyki to uderzenie serca sceny.', 'Napisz przy każdej kwestii czasownik. Jeśli przez całą stronę jest ten sam, scena stoi.'),
    T('Gorsze miejsce', 'Zerwanie przy stole jest trudne. Zerwanie w kolejce do kontroli na lotnisku, kiedy trzeba się uśmiechać i zdjąć buty, gra samo.'),
    TRAP('Pierwsza scena przepisywana dziesiąty raz', 'Poprawianie daje szybką nagrodę: widać postęp. Tyle że scenariusz ma wciąż trzy strony.', 'otwieram plik i chcę poprawić początek', 'zostawiam notatkę „poprawić później” i piszę scenę, której jeszcze nie ma'),
    P('scena-diagnoza', 'miejsce', 'skrot'),
  ] },
  dialog: { t: 'Mów o czymś innym', p: 'Dialog jest ciekawy tam, gdzie nie zgadza się z tym, czego postać chce.', m: 6, s: [
    T('Nikt nie mówi: jestem zraniony', 'W „Mr. Robot” Elliot w myślach wygłasza terapeutce całą tyradę o społeczeństwie. Na głos mówi: „Nic”. Cała scena mieszka w tej różnicy.', 'Podtekst nie jest zagadką dla widza. Widz ma rozumieć wszystko, a postać ma myśleć, że nic nie widać.'),
    TRY('podtekst', 'Wybierz lepszą kwestię', 'Trzy sytuacje. Za każdym razem jedna odpowiedź niesie więcej, niż mówi.'),
    T('Głos to zestaw uników', 'Saul zagaduje. Mike odpowiada jednym słowem. Dwight cytuje przepisy, których nie ma. Zakryj imiona: jeśli nie wiesz, kto mówi, postacie nie mają jeszcze głosów.'),
    T('Ekspozycja jako amunicja', 'Informację podaj wtedy, gdy ktoś używa jej przeciwko komuś. „Jesteś moim bratem” to notatka dla widza. „Tak mówi mój brat, prawnik z dyplomem z korespondencji” to cios, a wiemy to samo.'),
    TRAP('Wszystko brzmi sztucznie', 'Dialog czyta się oczami, a gra ustami. Przeczytaj na głos, chodząc. Miejsca, w których łapiesz oddech, są za długie.', 'kwestia brzmi jak napisana', 'mówię ją na głos trzy razy i zapisuję tę wersję, która wyszła, a nie tę, która była'),
    P('podtekst', 'glosy', 'proba'),
  ] },
  wstyd: { t: 'Komedia prawdy i wstydu', p: 'Śmieszne jest to, czego postać o sobie nie wie.', m: 6, s: [
    T('Kamera jest świadkiem', 'W „The Office” ekipa dokumentalna patrzy tak długo, aż ktoś pęknie. Michael mówi do kamery, jakim jest szefem. Potem widzimy, jakim jest. Żart powstaje w szczelinie pomiędzy.', 'Scenarzyści mieli na planie tak zwany worek cukierków: zapas dodatkowych kwestii i pomysłów. Najpierw grano scenę tak, jak została napisana, potem sięgano do worka.'),
    TRY('setka', 'Maszynka do setek', 'Losuj zderzenia: co postać mówi i co pokazuje kamera. Zapisz te, przy których się krzywisz.'),
    T('Rozsądne kroki w złą stronę', 'W „Dinner Party” nikt nie robi nic absurdalnego od razu. Każdy ruch gospodarzy jest próbą ratowania twarzy i każdy pogarsza sprawę. Eskalacja bierze się z logiki, nie z wygłupu.'),
    T('Serce na końcu', 'Greg Daniels pilnował, żeby w tym biurze było też coś prawdziwego. Po dwudziestu minutach wstydu wystarczy jeden cichy gest. Bez wstydu gest byłby kiczem, bez gestu wstyd byłby okrucieństwem.'),
    TRAP('Zabijasz żart, zanim go zapiszesz', 'W pokoju scenarzystów „The Office” potrafiono tygodniami grać w „a co, gdyby”. Ocena przychodziła później.', 'skreślam pomysł w głowie, bo jest głupi', 'zapisuję go w worku cukierków i dopisuję dwa jeszcze głupsze'),
    P('setka', 'eskalacja'),
  ] },
  wiedza: { t: 'Kto wie, a kto nie wie', p: 'Napięcie to zarządzanie informacją.', m: 6, s: [
    T('Bomba pod stołem', 'Hitchcock tłumaczył to tak: wybuch bez ostrzeżenia daje kilkanaście sekund zaskoczenia. Jeśli widz widział bombę, a bohaterowie rozmawiają o baseballu, masz kwadrans napięcia.'),
    TRY('wiedza', 'Przełącz, kto wie', 'Ta sama sytuacja, cztery różne sceny. Zmień, co wie widz i co wie bohater.'),
    T('Narrator, który ukrywa przed sobą', '„Mr. Robot” mówi do nas jak do wymyślonego przyjaciela. Ufamy temu głosowi, więc gdy okazuje się, że sam nie wiedział, zostajemy oszukani razem z nim. Uczciwie: wskazówki były na ekranie od początku.', 'Zasada: możesz ukryć przed widzem znaczenie. Nie ukrywaj, że coś zobaczył.'),
    T('Zapłać dług przed odsetkami', 'Tajemnica bez odpowiedzi męczy. Dawaj odpowiedź na małe pytanie w tej samej scenie, w której otwierasz większe.'),
    TRAP('Tłumaczysz na zapas', 'Boimy się, że widz nie zrozumie, więc mówimy mu to dwa razy. Widz, który sam złożył dwa fakty, jest po Twojej stronie.', 'dopisuję kwestię, żeby było jasne', 'usuwam ją i pytam jedną osobę, czy zrozumiała scenę bez niej'),
    P('teaser', 'pierwszy-czytelnik'),
  ] },
  swiat: { t: 'Jedna zmiana, reszta to skutki', p: 'Dobry świat ma jedno kłamstwo i sto konsekwencji.', m: 6, s: [
    T('Ciało jak ubranie', 'W „Altered Carbon” świadomość mieści się na dysku w karku, a ciała się wymienia. Jedna zmiana. Skutki: bogaci żyją setki lat, morderstwo może być tylko uszkodzeniem mienia, a detektyw bada zabójstwo człowieka, który sam go zatrudnił.', 'Laeta Kalogridis nie zaczęła od gadżetów. Zaczęła od tego, kogo stać na nieśmiertelność.'),
    T('Szczęście jak zaraza', '„Pluribus” też ma jedną zmianę: prawie wszyscy połączyli się we wspólny, życzliwy umysł. Nie ma laserów. Jest kobieta, której wszyscy chcą pomóc, i to jest straszne.'),
    TRY('skutki', 'Trzy rzędy skutków', 'Wpisz jedną zmianę i idź w głąb. Ciekawe rzeczy zaczynają się w trzecim rzędzie.'),
    T('Pokaż, nie wykładaj', 'Świata uczymy się z tego, na co nikt w nim nie zwraca uwagi. Nie „jak wiesz, od trzydziestu lat”, tylko kobieta, która rutynowo zakleja lustro przed zaśnięciem.'),
    TRAP('Encyklopedia zamiast sceny', 'Budowanie świata jest przyjemne i nieskończone. Zasada brzmi: wymyślaj tylko to, o co ktoś się w scenie potknie.', 'tworzę kolejną stronę o historii świata', 'zamieniam ostatni wymyślony fakt w kłótnię dwóch osób'),
    P('swiat'),
  ] },
  obrazem: { t: 'Pisz obrazem', p: 'Scenarzysta nie podaje obiektywu. Pisze zdanie, po którym jest tylko jeden możliwy obiektyw.', m: 7, s: [
    T('Zdanie to ujęcie', '„Mężczyzna stoi na pustyni” to plan ogólny. „Pot na szkle okularów” to detal. Nowy akapit to nowe ujęcie. Rytm akapitów jest montażem.', 'O „Pluribus” operator Marshall Adams mówił, że wizualne pomysły Gilligana i scenarzystów bywają na papierze, zanim on zacznie pracę.'),
    TRY('widac', 'Zamień stan na obraz', 'Kamera nie widzi samotności. Widzi rzeczy i czynności.'),
    T('Pięć decyzji w jednym kadrze', 'Jak blisko. Z jakiej wysokości. Jakim obiektywem. Gdzie w kadrze. Skąd światło. Każda z nich odpowiada na to samo pytanie: co widz ma poczuć?', 'W „Mr. Robot” twarze lądują w dolnym rogu, a nad nimi wisi pustka. Sam Esmail tłumaczył to krótko: świat Elliota jest wytrącony z równowagi, więc kadr też.'),
    GO('Wejdź do wizjera', 'Ustaw postać, przesuń światło, zmień ogniskową. Zobaczysz różnicę, zanim o niej przeczytasz.', 'kadr', 'Otwórz laboratorium kadru'),
    TRAP('Reżyserujesz na papierze', '„KAMERA JEDZIE, OSTROŚĆ PRZECHODZI” męczy czytelnika i irytuje ekipę. Zostaw to na kartę dla operatora.', 'wpisuję ruch kamery do akcji', 'opisuję, co widzimy i w jakiej kolejności, a resztę zapisuję w zakładce Kadr'),
    P('kadr-ze-sceny'),
  ] },
  model: { t: 'Idealny obrazek z AI', p: 'Nie szukaj magicznego promptu. Daj modelowi kadr, a nie życzenie.', m: 9, s: [
    T('Dlaczego opis nie wystarcza', 'Słowa „z dolnego rogu, 35 mm, lekko z dołu” każdy model rozumie trochę inaczej. Obraz rozumie tak samo. Dlatego laboratorium daje Ci dwie rzeczy naraz: szary kadr z manekinem i opis. Kadr mówi gdzie. Opis mówi co.'),
    { k: 'steps', t: 'Droga do kadru', l: [['Ustaw wizjer', 'Plan, ogniskowa, światło. Trzy minuty.'], ['Zrób arkusz postaci', 'Jeden obraz wzorcowy twarzy i ubrania. Używasz go potem zawsze.'], ['Wyślij kadr i prompt razem', 'Szary obraz jako kompozycja, arkusz jako twarz.'], ['Wygeneruj cztery', 'Wybierz według uczucia, nie według ostrości.'], ['Poprawiaj po jednej rzeczy', 'Światło albo mina, nigdy oba naraz. W laboratorium są gotowe poprawki.'], ['Porównaj z wizjerem', 'Suwak pokaże, czy model nie przestawił kamery.']] },
    TRY('modele', 'Wybierz narzędzie do zadania', 'Stan na grudzień 2026. Ta część starzeje się najszybciej, dlatego obok jest prompt, który sprawdzi rynek na dziś.'),
    TRY('test', 'Test trzech modeli', 'Żaden z dużych rankingów nie ma osobnej kategorii „kadr filmowy”. Zrób więc własny: ten sam prompt i ten sam szary kadr w trzech narzędziach.'),
    T('Skąd bierze się „wygląd z AI”', 'Za dużo światła, symetrii, ostrości i emocji. Model chce Ci zrobić plakat. Proś o jedno źródło światła, zwykłe ubranie, zmęczoną skórę i twarz, która coś ukrywa.'),
    TRAP('Generujesz zamiast pisać', 'Obrazki dają nagrodę co trzydzieści sekund. Scena daje ją po godzinie. Mózg wybierze obrazki.', 'robię piątą wersję tego samego kadru', 'zapisuję najlepszą i wracam do sceny, z której pochodzi'),
    P('wyglad', 'karta-modelu', 'ranking'),
  ] },
  operator: { t: 'Rozmowa z operatorem', p: 'Pokaż uczucie, zapytaj o drogę.', m: 5, s: [
    T('Obrazek otwiera rozmowę, nie zamyka', 'Dobry operator zobaczy w Twoim obrazku trzy rzeczy, których nie da się zrobić, i jedną lepszą. Jeśli przyniesiesz go jako zamówienie, dostaniesz kopię. Jeśli jako pytanie, dostaniesz film.', 'Vince Gilligan powiedział Adamsowi, żeby niczego nie zostawiał na stole, nawet jeśli trzeba będzie coś powtórzyć. To zaproszenie do ryzyka, nie instrukcja.'),
    { k: 'steps', t: 'Pięć zdań na spotkanie', l: [['W tej scenie widz ma poczuć…', 'Jedno słowo, nie trzy.'], ['Najważniejszy moment to…', 'Jedna sekunda, dla której istnieje scena.'], ['Tu jest moja propozycja kadru.', 'Szary kadr, obraz, dwie referencje.'], ['Co w niej jest dla mnie ważne, a co przypadkowe.', 'Pustka nad głową tak, kolor ściany nie.'], ['Jak zrobić to samo prościej?', 'I teraz słuchaj.']] },
    T('Uprzedź, że to AI', 'Powiedz wprost, które obrazy są wygenerowane. Model oszukuje fizykę: światło bez źródła, odbicia bez lampy. Karta operatora z laboratorium zawiera liczby, które da się sprawdzić na planie.'),
    GO('Przygotuj listę ujęć', 'Zapisane kadry trafiają do projektu. Eksport do PDF zawiera obraz, intencję i parametry.', 'kadry', 'Zobacz moje kadry'),
    TRAP('Upierasz się przy obrazku', 'Po stu wersjach obrazek jest już Twoim dzieckiem.', 'operator proponuje coś innego', 'pytam, czy w jego wersji widz poczuje to samo, i dopiero potem odpowiadam'),
  ] },
  poprawki: { t: 'Przepisywanie w sześciu przejściach', p: 'Nie poprawiaj wszystkiego naraz. Za każdym razem szukaj jednej rzeczy.', m: 7, s: [
    T('Od największego do najmniejszego', 'Nie ma sensu polerować dialogu w scenie, która wypadnie. Dlatego najpierw historia, potem sceny, na końcu słowa.'),
    TRY('przejscia', 'Sześć przejść', 'Odhaczaj po kolei. Diagnoza niżej czyta Twój tekst i wskazuje konkretne miejsca. To podpowiedzi, nie błędy.'),
    T('Uwagi to objawy', 'Kiedy kilka osób mówi, że w tym miejscu coś nie gra, prawie zawsze mają rację. Kiedy mówią, jak to naprawić, często się mylą. Zapisz, gdzie boli. Lekarstwo znajdź samodzielnie.'),
    TRAP('Strach przed pokazaniem', 'Tekst w szufladzie jest idealny, bo nikt go nie czytał.', 'mówię, że jeszcze nie jest gotowe', 'wysyłam pięć stron jednej osobie z jednym pytaniem: gdzie uciekła Ci uwaga?'),
    P('pierwszy-czytelnik', 'notatki', 'skrot'),
  ] },
  ai: { t: 'AI jako sparingpartner', p: 'Niech pyta, sprawdza i przeszkadza. Niech nie pisze za Ciebie.', m: 6, s: [
    T('Lepsze osobno, podobne razem', 'W eksperymencie opublikowanym w „Science Advances” w 2024 roku osoby, które dostały pomysły od AI, pisały opowiadania oceniane wyżej. Najwięcej zyskali najmniej kreatywni. Ale te opowiadania były do siebie bardziej podobne niż teksty pisane bez pomocy.', 'Wniosek: AI podnosi przeciętność. Legendy, które lubisz, nie są przeciętne.'),
    TRY('role', 'Co oddać, co zostawić', 'Dotknij zadania i zdecyduj, kto je robi.'),
    { k: 'steps', t: 'Cztery zasady', l: [['Najpierw Twoja wersja', 'Choćby zła. AI zapytane przed Tobą ustawi Ci horyzont.'], ['Proś o pytania, nie o odpowiedzi', 'Pytanie zostaje Twoje, odpowiedź jest wspólna z tysiącem osób.'], ['Odrzuć pierwsze trzy pomysły', 'To te najbardziej prawdopodobne.'], ['Zapisuj, co skąd pochodzi', 'Przyda się producentowi i Tobie.']] },
    T('Prawa i jawność', 'Amerykański urząd praw autorskich stwierdził w styczniu 2025 roku, że sam prompt nie czyni nikogo autorem wyniku. Chronione jest to, co stworzył człowiek. W Polsce i u konkretnego producenta lub funduszu zasady mogą być inne, więc przed złożeniem projektu sprawdź regulamin i powiedz, czego i jak używasz. To wskazówka, nie porada prawna.', 'Zanim wkleisz cały scenariusz, sprawdź też w ustawieniach narzędzia, czy Twoje rozmowy służą do trenowania modelu.'),
    TRAP('Rozmowa z AI zamiast strony', 'Po godzinie masz czterdzieści pomysłów i zero scen.', 'zadaję AI trzecie pytanie z rzędu', 'zamykam okno i piszę pięć minut to, co już wiem'),
    P('przesluchanie', 'dwie-minuty'),
  ] },
};
export const ORDER = PARTS.flatMap((p) => p[1]);
