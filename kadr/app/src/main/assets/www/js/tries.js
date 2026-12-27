// Ćwiczenia interaktywne. Każde zwraca element i zapisuje odpowiedzi w app.s.ans.
import { h, btn, chips, field, fill, icon, ibtn, toast, sheet, nn } from './lib.js';
import { app, saveState, saveProject } from './store.js';
import { block, uid, analyze } from './script.js';
import { LEGENDS } from './legends-data.js';
import { PRESETS } from './lab-data.js';
import { MODELSDB, NEEDS } from './models-data.js';
import { libCard } from './prompts.js';
import * as host from './host.js';

const mem = (k, def) => { app.s.ans[k] = { ...def, ...app.s.ans[k] }; const m = app.s.ans[k]; return [m, (o) => { Object.assign(m, o); saveState(); }]; };
const need = (ctx, fn) => () => (app.p ? fn(app.p) : ctx.newProject(fn));
const say = (text, kind = '') => h('p', { class: 'say ' + kind, role: 'status' }, text);

export const TRIES = {
  plan(ctx) { return planForm(() => { toast('Plan zapisany. Znajdziesz go na ekranie Dziś.'); }); },

  logline(ctx) {
    const [m, set] = mem('logline', { who: '', want: '', wall: '', cost: '', irony: '', own: '' });
    const out = h('textarea', { class: 'inp big', rows: 5, 'aria-label': 'Twój logline', oninput: () => set({ own: out.value }) });
    const make = () => { const g = (x, d) => m[x].trim() || d; return `${g('who', 'Ktoś')} musi ${g('want', 'zrobić coś konkretnego')}, ale ${g('wall', 'ktoś lub coś stoi na drodze')}. Jeśli się nie uda, ${g('cost', 'straci coś, czego nie da się odzyskać')}.${m.irony.trim() ? ' Kłopot w tym, że ' + m.irony.trim() + '.' : ''}`; };
    const up = (k) => (v) => { set({ [k]: v, own: '' }); out.value = make(); };
    out.value = m.own || make();
    const EX = { who: 'Umierający nauczyciel chemii', want: 'w kilka miesięcy zarobić na przyszłość rodziny', wall: 'jego jedyny talent wart takich pieniędzy jest zbrodnią, a szwagier ściga właśnie takich ludzi', cost: 'zostawi bliskich z długiem i prawdą o sobie', irony: 'to życie zaczyna mu się podobać' };
    const box = h('div', { class: 'stack' }); const draw = () => fill(box, field('Kto? (jedna cecha, która ma tu znaczenie)', m.who, up('who'), { ph: 'np. emerytowana iluzjonistka' }), field('Co musi zrobić?', m.want, up('want'), { ph: 'coś, co da się sfilmować', cap: 'none', help: 'chce' }), field('Co lub kto stoi na drodze?', m.wall, up('wall'), { cap: 'none', help: 'przeszkoda' }), field('Co straci?', m.cost, up('cost'), { cap: 'none', help: 'stawka' }), field('Dlaczego akurat ta osoba nadaje się najgorzej?', m.irony, up('irony'), { cap: 'none', help: 'ironia' }), out,
      h('div', { class: 'row' }, btn('Zapisz w projekcie', need(ctx, (p) => { p.logline = out.value.trim(); saveProject(); toast(`Logline jest w projekcie „${p.title}”.`); }), { icon: 'check' }), btn('Pokaż przykład', () => { set({ ...EX, own: '' }); draw(); out.value = make(); }, { kind: 'soft' })));
    draw(); return box;
  },

  postac(ctx) {
    const A = ['czuła', 'uczciwa', 'odważna', 'genialna w pracy', 'hojna', 'cierpliwa', 'zabawna', 'lojalna', 'skrupulatna', 'spokojna'], B = ['kłamie odruchowo', 'liczy cudze błędy', 'boi się ciszy', 'nie umie przegrać', 'potrzebuje widowni', 'nikomu nie oddzwania', 'kradnie drobiazgi', 'gardzi słabszymi', 'nie prosi o pomoc', 'ucieka, gdy jest dobrze'];
    const [m, set] = mem('postac', { name: '', a: A[1], b: B[0], want: '', need: '', lie: '', wound: '' }), line = h('p', { class: 'bigline' });
    const draw = () => { line.textContent = `${m.name || 'Ta osoba'} jest ${m.a}, a jednak ${m.b}.`; };
    const ca = chips(A.map((x) => [x, x]), m.a, (v) => { set({ a: v }); draw(); }), cb = chips(B.map((x) => [x, x]), m.b, (v) => { set({ b: v }); draw(); }); draw();
    return h('div', { class: 'stack' }, line, btn('Losuj zderzenie', () => { set({ a: A[Math.random() * A.length | 0], b: B[Math.random() * B.length | 0] }); ca.set(m.a); cb.set(m.b); draw(); }, { kind: 'soft', icon: 'dice' }), h('h4', {}, 'Osoba, która jest…'), ca, h('h4', {}, '…a jednak'), cb,
      field('Imię', m.name, (v) => { set({ name: v }); draw(); }, { cap: 'words' }), field('Czego chce? (umie to nazwać)', m.want, (v) => set({ want: v }), { help: 'chce' }), field('Czego potrzebuje? (nie umie)', m.need, (v) => set({ need: v }), { help: 'potrzebuje' }), field('Jakie kłamstwo trzyma ją w pionie?', m.lie, (v) => set({ lie: v }), { ph: 'np. „robię to dla rodziny”', help: 'klamstwo' }), field('Co się kiedyś stało, że źle odczytuje dzisiejszą sytuację?', m.wound, (v) => set({ wound: v }), { rows: 2, help: 'rana' }),
      btn('Dodaj postać do projektu', need(ctx, (p) => { if (!m.name.trim()) return toast('Nadaj postaci imię, choćby robocze.'); const old = p.chars.find((c) => c.name.toLowerCase() === m.name.trim().toLowerCase()), d = { name: m.name.trim(), want: m.want, need: m.need, lie: m.lie, wound: m.wound, contra: `${m.a}, a jednak ${m.b}` }; if (old) Object.assign(old, d); else p.chars.push({ id: uid(), voice: '', look: '', ...d }); saveProject(); toast(`${d.name} jest w projekcie „${p.title}”.`); }), { icon: 'check' }));
  },

  lancuch(ctx) {
    const [m, set] = mem('lancuch', { rows: [['', 'Nauczyciel dowiaduje się, że umiera'], ['wiec', 'Szuka szybkich pieniędzy dla rodziny'], ['potem', 'Jedzie na zakupy z żoną'], ['ale', 'Jedyny wspólnik, jakiego zna, to dawny uczeń, który go nie znosi'], ['wiec', 'Szantażuje go']] });
    const list = h('div', { class: 'chain' }), res = say('');
    const judge = () => { const l = m.rows.slice(1), bad = l.filter((r) => r[0] === 'potem').length, but = l.filter((r) => r[0] === 'ale').length; res.textContent = bad ? `${nn(bad, 'miejsce', 'miejsca', 'miejsc')} z „a potem”. Tam widz może wyjść po herbatę.` : !but ? 'Wszystko wynika, ale nic nie przeszkadza. Dodaj choć jedno „ale”.' : 'Trzyma się. Każda scena jest skutkiem albo przeszkodą.'; };
    const draw = () => { fill(list, m.rows.map((r, i) => h('div', { class: 'link' + (r[0] === 'potem' ? ' weak' : '') }, i > 0 && chips([['wiec', 'więc'], ['ale', 'ale'], ['potem', 'a potem']], r[0], (v) => { r[0] = v; set({}); draw(); }, { cls: 'mini', help: (v) => v }), h('div', { class: 'row tight' }, h('input', { class: 'inp', value: r[1], 'aria-label': 'Zdarzenie ' + (i + 1), oninput: (e) => { r[1] = e.target.value; set({}); } }), m.rows.length > 2 && ibtn('x', 'Usuń zdarzenie', () => { m.rows.splice(i, 1); m.rows[0][0] = ''; set({}); draw(); }))))); judge(); };
    draw();
    return h('div', { class: 'stack' }, list, res, h('div', { class: 'row' }, btn('Dodaj', () => { m.rows.push(['wiec', '']); set({}); draw(); list.querySelector('.link:last-child input').focus(); }, { kind: 'soft', icon: 'plus' }), btn('Zamień na karty scen', need(ctx, (p) => { const r = m.rows.filter((x) => x[1].trim()); for (const [link, x] of r) p.blocks.push(block('h', p.head === 'int' ? 'INT. ' : 'WN. ', { card: { sum: x.trim(), link } })); saveProject(); toast(`Dodano ${nn(r.length, 'kartę', 'karty', 'kart')} do tablicy.`, ['Zobacz', () => { location.hash = 'tablica'; }]); }), { icon: 'check' })));
  },

  krzywa() {
    const box = h('div', { class: 'stack' }), draw = (id) => { const L = LEGENDS.find((x) => x.id === id); fill(slot, h('h4', {}, L.ep), curve(L)); }, slot = h('div', { class: 'stack' });
    add2(box, chips(LEGENDS.map((l) => [l.id, l.t]), 'bb', draw, { cls: 'scroll' }), slot); draw('bb'); return box;
  },
  legendy() {
    const slot = h('div', { class: 'stack' }), draw = (id) => { const L = LEGENDS.find((x) => x.id === id), pr = PRESETS.find((x) => x.id === L.pre); fill(slot, h('p', { class: 'mute' }, L.y), h('p', { class: 'bigline' }, L.hook), h('h4', {}, 'Silnik'), h('p', {}, L.e), h('h4', {}, L.ep), curve(L), h('h4', {}, 'Co z tego wziąć'), h('ul', { class: 'take' }, L.take.map((x) => h('li', {}, x))), h('h4', {}, 'Kadr: ' + pr.n.toLowerCase()), h('p', {}, pr.why), btn('Otwórz ten kadr w laboratorium', () => { app.s.lab = { ...app.s.lab, ...pr.v, preset: pr.id }; saveState(); location.hash = 'kadr'; }, { kind: 'soft', icon: 'kadr' }), h('div', { class: 'card dark' }, h('h4', {}, 'Ćwiczenie na 10 minut'), h('p', {}, L.ex))); };
    draw('bb'); return h('div', { class: 'stack' }, chips(LEGENDS.map((l) => [l.id, l.t]), 'bb', draw, { cls: 'scroll' }), slot);
  },

  ciecie() {
    const S = [['h', 'WN. WARSZTAT – WIECZÓR', 0], ['a', 'Marta wchodzi. Olek podnosi głowę znad silnika.', 0], ['d', 'OLEK: Cześć.', 1, 'Powitanie. Widzimy, że się znają.'], ['d', 'MARTA: Cześć. Długi dzień?', 1, 'Grzeczność bez stawki.'], ['d', 'OLEK: Jak zawsze. A u ciebie?', 1, 'Nadal nikt niczego nie chce.'], ['a', 'Marta kładzie na stole kluczyki. Nie swoje.', 0], ['d', 'MARTA: Były w jego kurtce.', 0], ['a', 'Olek wyciera ręce. Długo.', 0], ['d', 'OLEK: To był mój brat. Kocham go, ale jestem na niego wściekły.', 1, 'Emocja wprost. Wycieranie rąk już to powiedziało.'], ['d', 'OLEK: Komu jeszcze pokazałaś?', 0], ['a', 'Marta zabiera kluczyki.', 0], ['d', 'MARTA: To ja już pójdę. Do zobaczenia.', 1, 'Scena skończyła się na kluczykach.'], ['d', 'OLEK: Na razie.', 1, 'Pożegnanie. Wyjdź wcześniej.']];
    const off = new Set(), res = say('Zostało do znalezienia: 6. Tnij bez litości.'), list = h('div', { class: 'cut' });
    S.forEach(([t, x, bad, why], i) => { const b = h('button', { type: 'button', class: 'l-' + t, 'aria-pressed': 'false', onclick: () => { off.has(i) ? off.delete(i) : off.add(i); const on = off.has(i); b.classList.toggle('off', on); b.setAttribute('aria-pressed', on); const good = [...off].filter((k) => S[k][2]).length, wrong = [...off].filter((k) => !S[k][2]).length; res.textContent = on ? (bad ? why : 'Tej linijki bronię: bez niej ginie informacja albo zwrot.') : 'Przywrócone.'; if (good === 6 && !wrong) res.textContent = 'Zostało siedem linijek. Nikt nie mówi, co czuje, a my wiemy: Olek ukrywa coś dla brata i boi się świadków.'; } }, x); list.append(b); });
    return h('div', { class: 'stack' }, list, res);
  },

  podtekst() {
    const Q = [['Ojciec po latach przychodzi na próbę zespołu syna. Syn jest zraniony.', [['Nie było cię przy mnie całe życie.', 0, 'Prawda, ale to notatka dla widza. Ojciec nie musi już nic odczytywać.'], ['Bilety są od siedemnastej.', 1, 'Traktuje ojca jak obcego. Ojciec to usłyszy, my też.'], ['Wynoś się stąd!', 0, 'Mocno, ale zamyka scenę. Nie ma już o co grać.']]],
      ['Ona wie, że on ma romans. Jedzą kolację.', [['Wiem o niej.', 0, 'Dobra puenta sceny, słaby początek. Zużywasz całą amunicję.'], ['Dlaczego mi to robisz?', 0, 'Pytanie, na które są tylko oczywiste odpowiedzi.'], ['Dosól. Ona chyba lubi słone.', 1, 'Pada przy soli, między kęsami. Teraz on musi zdecydować, czy usłyszał.']]],
      ['Szef zwalnia przyjaciela i chce wypaść dobrze.', [['To najtrudniejsza decyzja w moim życiu.', 0, 'Blisko: skupia się na sobie. Ale każdy szef w każdym filmie tak mówi.'], ['Chcę, żebyś wiedział, że ja też dziś źle spałem.', 1, 'Prosi o współczucie osobę, którą krzywdzi. Śmieszne i okropne naraz.'], ['Zwalniam cię.', 0, 'Uczciwe i szybkie. Postać traci szansę, żeby się skompromitować.']]]];
    let i = 0; const box = h('div', { class: 'stack' });
    const draw = () => { const [sit, opts] = Q[i], res = say('Która kwestia zostawia aktorowi najwięcej do zagrania?'); fill(box, h('p', { class: 'mute' }, `Sytuacja ${i + 1} z ${Q.length}`), h('p', { class: 'bigline' }, sit), opts.map(([x, ok, why]) => { const b = h('button', { type: 'button', class: 'option', onclick: () => { b.classList.add(ok ? 'good' : 'bad'); res.textContent = why; if (ok && !nx.isConnected) box.append(nx); } }, '– ' + x); return b; }), res); const nx = i < Q.length - 1 ? btn('Następna sytuacja', () => { i++; draw(); }) : say('Wspólny mianownik: najlepsza kwestia mówi o soli, biletach i śnie.', 'strong'); };
    draw(); return box;
  },

  setka(ctx) {
    const A = ['„Nie jestem typem osoby, która potrzebuje pochwał.”', '„Zespół traktuje mnie jak równego.”', '„Rozstaliśmy się w pełnej zgodzie.”', '„Świetnie radzę sobie ze stresem.”', '„Nigdy nie mieszam pracy z życiem prywatnym.”', '„Prezenty wybieram zawsze od serca.”', '„Nie pamiętam nawet, o co poszło.”', '„Mam doskonałe wyczucie chwili.”'], B = ['Na ścianie za plecami wisi oprawiony dyplom, który ta osoba sama wydrukowała.', 'Cięcie: przy stole zostało jedno krzesło. Dziecięce.', 'W tle ktoś cicho zamyka drzwi od zewnątrz.', 'Kamera zjeżdża na dłoń, która rozgina dwunasty spinacz.', 'Cięcie: karteczka z cudzym imieniem, przekreślonym, i dopisanym innym.', 'Długa pauza. Potem podaje dokładną datę i godzinę.', 'Cięcie: wszyscy śpiewają „Sto lat”. Nie tej osobie.', 'Zagląda w obiektyw. Mruga. Prosi, żeby tego nie używać.'];
    const r = (l) => l[Math.random() * l.length | 0], [m, set] = mem('setka', { a: A[0], b: B[0] }), a = h('p', { class: 'bigline' }), b = h('p', {}), show = () => { a.textContent = m.a; b.textContent = m.b; }; show();
    return h('div', { class: 'stack' }, h('div', { class: 'card' }, h('small', { class: 'mute' }, 'Mówi do kamery'), a), h('div', { class: 'card dark' }, h('small', {}, 'Kamera pokazuje'), b), h('div', { class: 'row' }, btn('Losuj', () => { set({ a: r(A), b: r(B) }); show(); }, { icon: 'dice' }), btn('Do worka cukierków', need(ctx, (p) => { p.notes.unshift({ id: uid(), x: `Worek cukierków\n${m.a}\n${m.b}`, d: Date.now() }); saveProject(); toast('Zapisano w notatkach projektu.'); }), { kind: 'soft', icon: 'plus', help: 'worek' })), h('p', { class: 'mute' }, 'Teraz zmień jedną połowę tak, żeby pasowała tylko do Twojej postaci.'));
  },

  wiedza() {
    const R = { '11': ['Wspólnota', 'Widz i bohaterka wiedzą, że w torbie jest dowód. Pytanie brzmi: jak wybrnie? Grają nerwy i plan.', 'Rozmowa z policjantem o pogodzie. Każde słowo jest ruchem w szachach.'], '10': ['Napięcie', 'Widz wie, bohaterka nie. Chcemy do niej krzyczeć. Możesz rozciągać czas.', 'Ona sama proponuje policjantowi, żeby zajrzał do torby. Szuka dla niego gumy do żucia.'], '01': ['Tajemnica', 'Bohaterka wie coś, czego nam nie mówi. Czytamy jej zachowanie jak wskazówki.', 'Przesuwa torbę stopą pod krzesło. Uśmiecha się o sekundę za długo.'], '00': ['Zaskoczenie', 'Nikt nie wie. Działa raz i krótko, za to przestawia wszystko, co było wcześniej.', 'Torba się przewraca. Wypada coś, czego żadne z nas się nie spodziewało.'] };
    let w = 1, b = 0; const box = h('div', { class: 'card dark stack' }); const draw = () => { const r = R[`${w}${b}`]; fill(box, h('p', { class: 'bigline' }, r[0]), h('p', {}, r[1]), h('p', { class: 'mono' }, r[2])); }; draw();
    return h('div', { class: 'stack' }, h('p', {}, 'Dworzec. Kobieta z torbą rozmawia z policjantem. W torbie jest dowód zbrodni.'), h('h4', {}, 'Widz'), chips([[1, 'wie'], [0, 'nie wie']], w, (v) => { w = v; draw(); }, { help: () => 'ironiadram' }), h('h4', {}, 'Bohaterka'), chips([[1, 'wie'], [0, 'nie wie']], b, (v) => { b = v; draw(); }, { help: () => 'ironiadram' }), box);
  },

  skutki(ctx) {
    const [m, set] = mem('skutki', { z: '', a: '', b: '', c: '', d: '' }), F = (k, l, ph) => field(l, m[k], (v) => set({ [k]: v }), { rows: 2, ph, help: k === 'd' ? 'stawka' : 'swiat.' + k });
    return h('div', { class: 'stack steps3' }, F('z', 'Jedna zmiana', 'np. Każdy zna datę swojej śmierci'), F('a', 'Pierwszy rząd: co zmienia się od razu?', 'np. Znikają ubezpieczenia na życie'), F('b', 'Drugi rząd: jak ludzie to obchodzą i na tym zarabiają?', 'np. Handel fałszywymi datami'), F('c', 'Trzeci rząd: jaki obyczaj, słowo lub przestępstwo powstaje?', 'np. Na pierwszej randce nie wolno pytać o rok'), F('d', 'Kto traci najbardziej? (to może być Twój bohater)', 'np. Dziewczyna z datą, która już minęła'),
      btn('Zapisz jako notatkę o świecie', need(ctx, (p) => { p.notes.unshift({ id: uid(), d: Date.now(), x: `Zasada świata: ${m.z}\n1. ${m.a}\n2. ${m.b}\n3. ${m.c}\nTraci: ${m.d}` }); saveProject(); toast('Notatka jest w projekcie.'); }), { icon: 'check' }));
  },

  widac() {
    const Q = [['Jest samotny.', ['Nakrywa do stołu dla dwojga. Drugi talerz odkłada czysty do szafki.', 'Patrzy smutno w okno, a po policzku płynie łza.', 'Czuje, że nikt go nie rozumie.'], 0, 'Czynność, którą powtarza codziennie. Widz sam dopowiada słowo „samotny”.'], ['Boi się szefa.', ['Jest bardzo zdenerwowana przed spotkaniem.', 'Poprawia włosy w odbiciu wyłączonego monitora. Zauważa plamę. Zakłada marynarkę mimo upału.', 'Serce wali jej jak młotem.'], 1, 'Trzy konkretne czynności i upał, który widać. Operator już wie, od czego zacząć.'], ['Są małżeństwem od dawna i nie jest dobrze.', ['Od lat się nie dogadują.', 'Kłócą się o wszystko.', 'On zakręca pastę do zębów. Ona odkręca. Żadne nie podnosi wzroku.'], 2, 'Cała historia w nakrętce. Zero dialogu.']];
    let i = 0; const box = h('div', { class: 'stack' }), draw = () => { const [st, o, ok, why] = Q[i], res = say('Które zdanie umie zobaczyć kamera?'); const nx = i < 2 ? btn('Dalej', () => { i++; draw(); }) : say('Test na każde zdanie akcji: czy da się to sfilmować?', 'strong'); fill(box, h('p', { class: 'bigline' }, st), o.map((x, k) => { const b = h('button', { type: 'button', class: 'option', onclick: () => { b.classList.add(k === ok ? 'good' : 'bad'); res.textContent = k === ok ? why : 'Kamera tego nie pokaże albo pokaże kliszę.'; if (k === ok && !nx.isConnected) box.append(nx); } }, x); return b; }), res); }; draw(); return box;
  },

  modele() {
    const slot = h('div', { class: 'stack' }), draw = (id) => { const n = NEEDS.find((x) => x[0] === id); fill(slot, n[2].map((mid, i) => { const M = MODELSDB[mid]; return h('div', { class: 'card' + (i ? '' : ' dark') }, h('small', {}, i ? 'Druga opcja' : 'Zacznij tutaj'), h('h4', {}, M.n), h('p', {}, M.d), h('p', { class: 'small' }, 'Jak: ' + M.how), M.warn && h('p', { class: 'small' }, 'Uwaga: ' + M.warn)); }), h('p', { class: 'mute small' }, n[3])); }; draw('kadr');
    return h('div', { class: 'stack' }, chips(NEEDS.map((n) => [n[0], n[1]]), 'kadr', draw), slot, libCard('ranking'));
  },
  test() {
    const C = ['Kompozycja jak w wizjerze', 'Światło ma źródło', 'Twarz i dłonie bez błędów', 'Nie wygląda jak reklama', 'Czuję to, co miało być'], box = h('div', { class: 'stack' }); const T = app.s.tests.length ? app.s.tests : (app.s.tests = [{ n: 'ChatGPT', v: [] }, { n: 'Gemini', v: [] }, { n: 'Midjourney', v: [] }]);
    const res = say(''), sum = (t) => C.reduce((a, _, i) => a + (t.v[i] || 0), 0), judge = () => { const done = T.filter((t) => C.every((_, i) => t.v[i])); const best = [...done].sort((a, b) => sum(b) - sum(a))[0]; res.textContent = best ? `Na razie wygrywa ${best.n}: ${sum(best)} z 25. Powtórz test na drugim kadrze, zanim zapłacisz za abonament.` : 'Oceń każdy wynik od 1 do 5.'; };
    fill(box, T.map((t) => h('details', { class: 'card', open: t === T[0] }, h('summary', {}, h('input', { class: 'inp', value: t.n, 'aria-label': 'Nazwa modelu', onclick: (e) => e.preventDefault(), oninput: (e) => { t.n = e.target.value; saveState(); judge(); } })), C.map((c, i) => h('div', { class: 'rate' }, h('span', {}, c), chips([1, 2, 3, 4, 5].map((x) => [x, String(x)]), t.v[i], (v) => { t.v[i] = v; saveState(); judge(); }, { cls: 'mini' }))))), res); judge(); return box;
  },

  przejscia(ctx) {
    const P = [['Historia', 'Czy każda scena wynika z poprzedniej? Wyrzuć te z „a potem”.'], ['Postać', 'Czy bohater decyduje, czy tylko reaguje? Zaznacz jego decyzje.'], ['Sceny', 'Co się zmienia w każdej? Zapisz zwrot na karcie.'], ['Dialog', 'Zakryj imiona. Skreśl emocje mówione wprost.'], ['Obraz', 'Czy da się to sfilmować? Zamień stany na czynności.'], ['Cięcie', 'Usuń pierwsze i ostatnie linijki scen. Zdejmij dziesięć procent.']];
    const key = 'przejscia:' + (app.p?.id || ''), [m, set] = mem(key, { d: [] });
    return h('div', { class: 'stack' }, P.map(([t, d], i) => { const b = h('button', { type: 'button', class: 'tick' + (m.d.includes(i) ? ' on' : ''), 'aria-pressed': String(m.d.includes(i)), onclick: () => { set({ d: m.d.includes(i) ? m.d.filter((x) => x !== i) : [...m.d, i] }); b.classList.toggle('on'); b.setAttribute('aria-pressed', String(m.d.includes(i))); } }, h('span', { class: 'dot' }, icon('check', 18)), h('span', {}, h('b', {}, t), h('small', {}, d))); return b; }), app.p ? h('div', { class: 'stack' }, h('h4', {}, `Diagnoza: ${app.p.title}`), diagnosis(app.p, ctx.openBlock)) : h('p', { class: 'mute' }, 'Otwórz projekt, a pojawi się tu diagnoza tekstu.'));
  },

  role() {
    const Q = [['Wymyślić, o czym jest mój film', 'ja', 'To jedyna rzecz, której nikt inny nie ma. Oddaj ją, a dostaniesz średnią.'], ['Zadać mi dziesięć pytań o bohatera', 'ai', 'Świetna robota dla AI: pytania są tanie, odpowiedzi Twoje.'], ['Napisać kulminacyjny dialog', 'ja', 'Możesz poprosić o diagnozę, ale te słowa mają pachnieć Tobą.'], ['Znaleźć dziury w logice wydarzeń', 'ai', 'Cierpliwy czytelnik bez wstydu. Sprawdź jego zarzuty.'], ['Zagrać drugą postać w próbie', 'ai', 'Dobry partner do improwizacji. Zapisuj swoje kwestie, nie jego.'], ['Zdecydować, która wersja jest lepsza', 'ja', 'Gust to mięsień. Rośnie tylko wtedy, gdy go używasz.'], ['Pokazać operatorowi nastrój kadru', 'ai', 'Tak, z Twojego kadru w wizjerze i z jasną informacją, że to AI.']];
    return h('div', { class: 'stack' }, Q.map(([q, a, why]) => { const r = h('p', { class: 'small', role: 'status' }); return h('div', { class: 'card' }, h('p', {}, q), chips([['ja', 'Ja'], ['ai', 'AI']], null, (v) => { r.textContent = (v === a ? 'Zgoda. ' : 'Tu warto się spierać. ') + why; }, { cls: 'mini' }), r); }));
  },
};
function add2(el, ...k) { el.append(...k); }

export function curve(L) {
  const NS = 'http://www.w3.org/2000/svg', W = 340, H = 170, X = (v) => 14 + (v / 100) * (W - 28), Y = (v) => H - 14 - (v / 100) * (H - 34);
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class', 'curve'); svg.setAttribute('role', 'group'); svg.setAttribute('aria-label', 'Krzywa napięcia');
  const mk = (t, a) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
  let d = `M${X(L.c[0][0])},${Y(L.c[0][1])}`; for (let i = 1; i < L.c.length; i++) { const [a, b] = L.c[i - 1], [x, y] = L.c[i], m = (X(a) + X(x)) / 2; d += ` C${m},${Y(b)} ${m},${Y(y)} ${X(x)},${Y(y)}`; }
  svg.append(mk('path', { d: `${d} L${X(L.c.at(-1)[0])},${H} L${X(L.c[0][0])},${H}Z`, class: 'area' }), mk('path', { d, class: 'line' }));
  const info = h('div', { class: 'pointinfo', role: 'status' }), dots = [], show = (i) => { dots.forEach((x, k) => x.classList.toggle('on', k === i)); fill(info, h('div', { class: 'row tight' }, h('b', {}, L.c[i][2]), h('span', { class: 'row tight' }, ibtn('back', 'Poprzedni punkt', () => show((i + L.c.length - 1) % L.c.length)), ibtn('next', 'Następny punkt', () => show((i + 1) % L.c.length)))), h('p', {}, L.c[i][3])); };
  L.c.forEach(([x, y, t], i) => { const g = mk('g', { class: 'pt', tabindex: 0, role: 'button', 'aria-label': t }); g.append(mk('circle', { cx: X(x), cy: Y(y), r: 20, class: 'hit' }), mk('circle', { cx: X(x), cy: Y(y), r: 6, class: 'dotc' })); g.addEventListener('click', () => show(i)); g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(i); } }); dots.push(g); svg.append(g); });
  show(0); return h('div', { class: 'curvebox' }, svg, info);
}

const KIND = { potem: 'Łączniki', zwrot: 'Zwroty', scena: 'Długie sceny', wprost: 'Emocje wprost', dlugi: 'Długie kwestie', powitanie: 'Powitania', filtr: 'Słowa-filtry', blok: 'Długie akapity', didaskalia: 'Didaskalia' };
export function diagnosis(p, openBlock) {
  const a = analyze(p.blocks); if (!p.blocks.length) return h('p', { class: 'mute' }, 'Tekst jest jeszcze pusty. Wróć po pierwszej scenie.');
  const g = new Map(); for (const x of a.hits) g.set(x.kind, [...(g.get(x.kind) || []), x]); const tot = a.cast.reduce((s, c) => s + c.n, 0) || 1;
  return h('div', { class: 'stack' }, h('div', { class: 'bar2', role: 'img', 'aria-label': `Dialog ${a.dialogue} procent, akcja ${100 - a.dialogue} procent` }, h('span', { style: { width: Math.max(18, Math.min(82, a.dialogue)) + '%' } }, `Dialog ${a.dialogue}%`), h('span', {}, `Akcja ${100 - a.dialogue}%`)),
    a.cast.length > 0 && h('div', { class: 'bars' }, a.cast.slice(0, 6).map((c) => h('div', {}, h('span', {}, c.name), h('i', { style: { width: (100 * c.n) / a.cast[0].n * 0.5 + '%' } }), h('small', {}, `${Math.round((100 * c.n) / tot)}% kwestii`)))),
    a.hits.length ? Object.keys(KIND).filter((k) => g.has(k)).map((k) => h('details', { class: 'diag' }, h('summary', { 'data-help': 'diag.' + k }, KIND[k], h('b', {}, String(g.get(k).length))), g.get(k).slice(0, 40).map((x) => h('button', { type: 'button', class: 'hit', onclick: () => openBlock(x.id) }, h('span', {}, x.msg), x.quote && h('small', { class: 'mono' }, x.quote))))) : h('p', { class: 'say strong' }, 'Nic nie rzuca się w oczy. Teraz przeczytaj na głos.'));
}

export function planForm(done) {
  const p = { when: '', where: '', min: 'jedna kwestia dialogu', trap: '', then: '', rem: false, time: '21:00', days: [1, 2, 3, 4, 5, 6, 7], ...app.s.plan };
  const line = h('p', { class: 'bigline' }), draw = () => { line.textContent = `Kiedy ${p.when || '…'}, ${p.where ? 'siadam ' + p.where + ' i ' : ''}piszę. Wystarczy ${p.min || '…'}.`; }; draw();
  const F = (l, k, o) => field(l, p[k], (v) => { p[k] = v; draw(); }, { cap: 'none', ...o });
  const rem = h('div', { class: 'stack' }), drawR = () => fill(rem, h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: p.rem, onchange: (e) => { p.rem = e.target.checked; drawR(); } }), h('span', {}, 'Przypominaj mi moim własnym hakiem')), p.rem && [h('label', { class: 'field' }, h('span', { class: 'lab' }, 'Godzina'), h('input', { class: 'inp', type: 'time', value: p.time, onchange: (e) => { p.time = e.target.value || '21:00'; } })), chips(['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'Sb', 'Nd'].map((d, i) => [i + 1, d]), p.days, (v) => { p.days = v; }, { multi: true, cls: 'mini' })]); drawR();
  return h('div', { class: 'stack' }, line, F('Kiedy…', 'when', { ph: 'odstawiam kubek po kolacji', hint: 'Coś, co i tak robisz codziennie.', help: 'sygnal' }), F('Gdzie siadasz?', 'where', { ph: 'przy stole w kuchni' }), F('Minimum na zły dzień', 'min', { hint: 'Tak małe, że głupio nie zrobić.', help: 'minimum' }), F('Co najczęściej Cię zatrzymuje?', 'trap', { ph: 'biorę telefon do ręki', help: 'pulapka' }), F('Jeśli to się stanie, to…', 'then', { ph: 'odkładam go do szuflady i piszę jedno zdanie', help: 'jesli' }), host.isAndroid ? rem : h('p', { class: 'mute small' }, 'Codzienne przypomnienie działa w aplikacji na Androida.'),
    btn('Zapisz plan', () => { app.s.plan = { ...p }; saveState(); syncReminder(); done(); }, { icon: 'check' }));
}
export function syncReminder() { const p = app.s.plan; if (!p) return; const [a, b] = (p.time || '21:00').split(':').map(Number); host.setReminder(!!p.rem && p.days.length > 0, a, b, p.days, app.s.hook?.x ? 'Co dalej: ' + app.s.hook.x : `Dziś wystarczy: ${p.min}`); }
