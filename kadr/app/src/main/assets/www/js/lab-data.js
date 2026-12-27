// Słownik kadru: polska etykieta dla Ciebie, angielski opis dla modelu, sens dla operatora.
export const SIZE = [
  ['ews', 'Daleki', 'extreme wide shot, the figure is tiny in the environment', 'Człowiek jest mały wobec świata. Samotność, skala, los.'],
  ['ws', 'Ogólny', 'wide shot, full figure with generous environment', 'Relacja postaci z miejscem. Kto tu rządzi: człowiek czy przestrzeń?'],
  ['fs', 'Pełny', 'full shot, head to toe', 'Ciało gra. Dobre dla komedii i chodu.'],
  ['cow', 'Amerykański', 'medium long shot framed from mid-thigh up', 'Postawa i ręce. Klasyka konfrontacji.'],
  ['ms', 'Średni', 'medium shot framed from the waist up', 'Rozmowa. Neutralny dystans społeczny.'],
  ['mcu', 'Półzbliżenie', 'medium close-up framed from the chest up', 'Zaczynamy czytać myśli.'],
  ['cu', 'Zbliżenie', 'close-up of the face', 'Decyzja, której nikt inny w pokoju nie widzi.'],
  ['ecu', 'Detal', 'extreme close-up on the eyes', 'Jak krzyk. Najwyżej raz w odcinku.'],
];
export const LENS = [
  [18, '18', 'an ultra-wide 18mm lens with visible perspective stretch', 'Przestrzeń się rozciąga, twarz z bliska się wykrzywia.'],
  [24, '24', 'a wide 24mm lens', 'Dużo świata, lekki niepokój z bliska.'],
  [35, '35', 'a 35mm lens with a natural sense of space', 'Jakbyśmy stali obok.'],
  [50, '50', 'a 50mm lens with natural perspective', 'Neutralnie. Uwaga na twarzy.'],
  [85, '85', 'an 85mm lens with compressed background', 'Tło się przybliża, postać odkleja się od świata.'],
  [135, '135', 'a 135mm telephoto lens with strongly compressed perspective', 'Podglądamy z daleka. Postać uwięziona w tle.'],
];
export const APERTURE = [[1.4, 'f/1,4', 'very shallow depth of field, background dissolved'], [2.8, 'f/2,8', 'shallow depth of field'], [5.6, 'f/5,6', 'moderate depth of field, background readable'], [11, 'f/11', 'deep focus, everything sharp from foreground to background']];
export const ASPECT = [['2.39', '2,39:1', '239:100', '21:9'], ['2.00', '2:1', '2:1', '16:9'], ['1.85', '1,85:1', '37:20', '16:9'], ['16:9', '16:9', '16:9', '16:9'], ['4:3', '4:3', '4:3', '4:3'], ['9:16', '9:16', '9:16', '9:16']];
export const POSE = [['stoi', 'Stoi', 'standing still'], ['siedzi', 'Siedzi', 'sitting on a plain chair'], ['idzie', 'Idzie', 'walking']];
export const PEOPLE = [['sam', 'Sam w kadrze', 'alone in the frame'], ['dwoje', 'Dwie osoby', 'with a second person standing close, facing each other at an angle'], ['ramie', 'Przez ramię', 'seen over the out-of-focus shoulder of a second person in the foreground'], ['tlum', 'Tłum w tle', 'with a still, evenly spaced crowd standing behind, all looking at the same point']];
export const SET = [
  ['pokoj', 'Pokój', 'a lived-in room with a window and half-closed venetian blinds, a sofa and a small lamp'], ['biuro', 'Biuro', 'an ordinary open-plan office with cubicles, old monitors, vertical blinds and fluorescent ceiling panels'],
  ['korytarz', 'Korytarz', 'a long, narrow institutional corridor with closed doors on both sides and ceiling light panels, one of them failing'], ['ulica', 'Ulica nocą', 'a rain-wet city street at night with lit signs, tall facades and reflections on the asphalt'],
  ['pustynia', 'Pustynia', 'an empty high desert with flat-topped mesas on the horizon, scattered rocks and an old camper van parked in the distance'], ['osiedle', 'Osiedle', 'a perfectly tidy suburban street with identical low houses, trimmed trees and no cars'], ['studio', 'Puste tło', 'a plain, empty, dark grey space'],
];
export const LIGHT = [
  ['okno', 'Okno z boku', 'soft window light from the side as the only key, gentle falloff across the face', 'Naturalnie, z jedną ciemniejszą stroną twarzy.'],
  ['rembrandt', 'Rembrandt', 'Rembrandt lighting, a single high three-quarter key leaving a small triangle of light on the shadowed cheek', 'Postać ma tajemnicę, ale jeszcze jej ufamy.'],
  ['polowa', 'Pół twarzy', 'hard split lighting, exactly half of the face in deep shadow', 'Dwie osoby w jednej twarzy.'],
  ['kontra', 'Kontra', 'strong backlight, the figure is almost a silhouette with a thin rim of light', 'Nie widzimy, co postać czuje. Zagrożenie albo legenda.'],
  ['gora', 'Z sufitu', 'flat overhead practical light, dark eye sockets', 'Instytucja, przesłuchanie, zmęczenie.'],
  ['przod', 'Miękkie z przodu', 'broad soft frontal light with very low contrast', 'Nic do ukrycia. Komedia, reklama, fałszywy spokój.'],
  ['slonce', 'Ostre słońce', 'hard midday sun with crisp short shadows', 'Bezlitosne. Nie ma gdzie się schować.'],
  ['zlota', 'Niskie słońce', 'very low warm sun from behind and the side, long shadows', 'Koniec czegoś. Uwaga na pocztówkę.'],
  ['dol', 'Od dołu', 'unnatural underlighting from a low source such as a screen or a fire', 'Coś jest nie tak z tą osobą albo z tym światem.'],
];
export const TIME = [['dzien', 'Dzień', 'daytime'], ['zmierzch', 'Zmierzch', 'dusk, blue hour'], ['noc', 'Noc', 'night']];
export const CONTRAST = [[1, 'Łagodny', 'low contrast, open shadows'], [2, 'Średni', 'moderate contrast, shadows keep some detail'], [4, 'Mocny', 'high contrast chiaroscuro, shadows fall to near black']];
export const PALETTE = [
  ['naturalna', 'Naturalna', ['#1b1b1a', '#f1efe9'], 'restrained natural colour, neutral whites, no colour cast'],
  ['spalona', 'Spalona ziemia', ['#2a2410', '#f3dfae'], 'sun-bleached ochre and dusty yellow with muted olive greens and one small saturated accent'],
  ['bursztyn', 'Bursztyn i cień', ['#1a100a', '#f0c990'], 'warm tungsten amber highlights against deep brown-black shadows'],
  ['sod', 'Zimna sieć', ['#0a1614', '#cfe0c8'], 'cool desaturated grey-green with sickly practical lights'],
  ['neon', 'Neonowy deszcz', ['#0b0d24', '#f2c1cf'], 'deep blue night with cyan and magenta neon reflections'],
  ['jarzeniowka', 'Świetlówka', ['#1a1f1c', '#eef2e2'], 'plain slightly green fluorescent office colour, beige and grey, deliberately unglamorous'],
  ['akcent', 'Jeden żółty akcent', ['#16222b', '#f6eebf'], 'clean pale blue sky and white surfaces with one strong yellow accent on the main character'],
  ['czb', 'Czarno-biała', ['#000000', '#ffffff'], 'true black and white with a full tonal range and silvery highlights'],
];
export const TEXTURE = [
  ['film35', 'Taśma 35 mm', 'shot on 35mm motion picture film, fine organic grain, gentle halation around bright practicals'], ['cyfra', 'Czysta cyfra', 'shot on a large-format digital cinema camera, clean image, soft highlight roll-off'],
  ['anamorf', 'Anamorfot', 'vintage anamorphic lens character, oval bokeh, slight edge softness'], ['film16', 'Taśma 16 mm', 'shot on 16mm film, visible coarse grain, slightly soft'], ['dokument', 'Dokument', 'observational documentary footage, handheld, slightly imperfect framing as if the operator just found the shot'],
];
export const DEFAULT = { size: 'ms', lens: 35, pitch: 0, azim: 30, roll: 0, px: 0, py: 0, aspect: '2.39', pose: 'stoi', people: 'sam', set: 'pokoj', light: 'okno', flip: 0, time: 'dzien', contrast: 2, f: 2.8, haze: 0, palette: 'naturalna', texture: 'film35', title: '', action: '', place: '', who: '', feel: '' };

export const PRESETS = [
  { id: 'pustka', n: 'Człowiek wobec pustki', s: 'w duchu „Breaking Bad”', why: 'Szeroko, ostro, dużo nieba. Pejzaż mówi, że nikt nie przyjdzie z pomocą.', v: { set: 'pustynia', size: 'ews', lens: 24, azim: 200, pitch: -2, px: -0.5, py: -0.35, light: 'slonce', time: 'dzien', f: 11, contrast: 2, palette: 'spalona', texture: 'film35', aspect: '16:9', people: 'sam', pose: 'stoi', haze: 0, roll: 0, feel: 'że tu nie ma świadków', action: 'patrzy na horyzont, w ręku trzyma coś, czego nie powinien mieć' } },
  { id: 'geometria', n: 'Geometria pułapki', s: 'w duchu „Zadzwoń do Saula”', why: 'Architektura trzyma postać w ramce. Linie zbiegają się na kimś małym.', v: { set: 'korytarz', size: 'ws', lens: 24, azim: 0, pitch: 0, px: 0, py: -0.3, light: 'gora', time: 'noc', f: 5.6, contrast: 4, palette: 'bursztyn', texture: 'cyfra', aspect: '16:9', people: 'sam', pose: 'stoi', haze: 0, roll: 0, feel: 'że wyrok już zapadł', action: 'poprawia mankiet przed wejściem na salę' } },
  { id: 'rog', n: 'Wciśnięty w róg', s: 'w duchu „Mr. Robot”', why: 'Twarz w dolnym rogu, nad nią ciężar pustki. Kadr jest tak samo wyobcowany jak bohater.', v: { set: 'biuro', size: 'mcu', lens: 35, azim: 25, pitch: 0, px: -0.62, py: -0.5, light: 'gora', time: 'noc', f: 2.8, contrast: 4, palette: 'sod', texture: 'cyfra', aspect: '16:9', people: 'sam', pose: 'siedzi', haze: 0, roll: 0, feel: 'że ktoś jeszcze jest w tym pokoju', action: 'słucha szefa, ale patrzy w stronę wyjścia' } },
  { id: 'noir', n: 'Neonowy noir', s: 'w duchu „Altered Carbon”', why: 'Detektyw, deszcz, pół twarzy. Stary gatunek w nowym ciele.', v: { set: 'ulica', size: 'mcu', lens: 50, azim: -35, pitch: -6, px: 0.4, py: -0.1, light: 'polowa', time: 'noc', f: 1.4, contrast: 4, palette: 'neon', texture: 'anamorf', aspect: '2.39', people: 'sam', pose: 'stoi', haze: 1, roll: 0, feel: 'że to miasto już kupiło tę osobę', action: 'zapala papierosa i nie patrzy na ciało' } },
  { id: 'jedyna', n: 'Jedyna nieszczęśliwa osoba', s: 'w duchu „Pluribus”', why: 'Idealny porządek, wszyscy patrzą tak samo, jedna osoba pod prąd.', v: { set: 'osiedle', size: 'fs', lens: 35, azim: 0, pitch: 0, px: 0, py: -0.25, light: 'przod', time: 'dzien', f: 11, contrast: 1, palette: 'akcent', texture: 'cyfra', aspect: '2.39', people: 'tlum', pose: 'stoi', haze: 0, roll: 0, feel: 'że życzliwość może być groźbą', action: 'stoi z założonymi rękami i jako jedyna się nie uśmiecha' } },
  { id: 'podgladanie', n: 'Kamera, która podgląda', s: 'w duchu „The Office”', why: 'Długa ogniskowa z drugiego końca biura. Śmiech rodzi się z tego, że ktoś nie wie, że go widać.', v: { set: 'biuro', size: 'ms', lens: 135, azim: 40, pitch: 0, px: 0.2, py: 0, light: 'gora', time: 'dzien', f: 5.6, contrast: 1, palette: 'jarzeniowka', texture: 'dokument', aspect: '16:9', people: 'sam', pose: 'siedzi', haze: 0, roll: 1.5, feel: 'wstyd za kogoś innego', action: 'ćwiczy spontaniczny śmiech, zanim wejdą goście' } },
  { id: 'setka', n: 'Setka do kamery', s: 'komedia dokumentalna', why: 'Prosto, płasko, bez ucieczki. Postać kłamie, kadr nie.', v: { set: 'biuro', size: 'mcu', lens: 50, azim: 12, pitch: 0, px: -0.12, py: 0, light: 'przod', time: 'dzien', f: 2.8, contrast: 1, palette: 'jarzeniowka', texture: 'dokument', aspect: '16:9', people: 'sam', pose: 'siedzi', haze: 0, roll: 0, feel: 'że zaraz powie o jedno zdanie za dużo', action: 'mówi do kamery z całkowitą pewnością siebie' } },
  { id: 'przeszlosc', n: 'Czarno-białe jutro', s: 'żywot po wszystkim', why: 'Kolor odszedł razem z dawnym życiem. Kontra i zwykła czynność.', v: { set: 'pokoj', size: 'cow', lens: 50, azim: 100, pitch: 0, px: 0.45, py: -0.1, light: 'kontra', time: 'noc', f: 2.8, contrast: 4, palette: 'czb', texture: 'film35', aspect: '16:9', people: 'sam', pose: 'siedzi', haze: 1, roll: 0, feel: 'tęsknotę za dawnym złem', action: 'ogląda stare nagranie i nie rusza jedzenia' } },
  { id: 'rozmowa', n: 'Rozmowa z nożem w stole', s: 'konfrontacja', why: 'Przez ramię: widzimy twarz i to, komu się opiera.', v: { set: 'pokoj', size: 'mcu', lens: 50, azim: 18, pitch: 0, px: -0.35, py: 0, light: 'rembrandt', time: 'noc', f: 2.8, contrast: 4, palette: 'bursztyn', texture: 'film35', aspect: '2.39', people: 'ramie', pose: 'siedzi', haze: 0, roll: 0, feel: 'że uprzejmość się skończyła', action: 'uśmiecha się grzecznie i nie mruga' } },
];

const pick = (l, v) => l.find((x) => x[0] === v) || l[0];
export const facing = (a) => { const x = Math.abs((((a + 180) % 360) + 360) % 360 - 180); return x < 12 ? ['przodem', 'facing the camera'] : x < 65 ? ['trzy czwarte', 'in three-quarter view'] : x < 115 ? ['profil', 'in clean profile'] : x < 160 ? ['trzy czwarte tyłem', 'in three-quarter back view'] : ['tyłem', 'seen from behind']; };
export const angle = (p) => (p <= -22 ? ['żabia perspektywa', "extreme low angle from near the ground"] : p <= -7 ? ['lekko z dołu', 'slightly low angle looking up'] : p < 9 ? ['poziom oczu', 'eye-level camera'] : p < 32 ? ['z góry', 'high angle looking down'] : p < 65 ? ['mocno z góry', 'steep high angle'] : ['z lotu ptaka', "bird's-eye view from directly above"]);
export const spot = (x, y) => { const h = x < -0.2 ? 'left' : x > 0.2 ? 'right' : '', v = y < -0.2 ? 'lower' : y > 0.2 ? 'upper' : ''; if (!h && !v) return ['środek kadru', 'centred in the frame']; const pl = [v === 'lower' ? 'dół' : v === 'upper' ? 'góra' : '', h === 'left' ? 'lewa' : h === 'right' ? 'prawa' : ''].filter(Boolean).join(', '); return [pl, `placed at the ${v}${v && h ? ' ' : ''}${h}${v && !h ? ' centre' : ''} of the frame, leaving heavy empty negative space on the opposite side`]; };

export function parts(s) {
  return {
    size: pick(SIZE, s.size), lens: pick(LENS, s.lens), ap: pick(APERTURE, s.f), pose: pick(POSE, s.pose), people: pick(PEOPLE, s.people), set: pick(SET, s.set), light: pick(LIGHT, s.light), time: pick(TIME, s.time), con: pick(CONTRAST, s.contrast), pal: pick(PALETTE, s.palette), tex: pick(TEXTURE, s.texture), asp: pick(ASPECT, s.aspect),
    face: facing(s.azim), ang: angle(s.pitch), spot: spot(s.px, s.py), side: Math.abs(s.azim) < 100 ? (s.flip ? 'from camera left' : 'from camera right') : '',
  };
}
const REAL = 'Real skin with pores and small imperfections, practical wardrobe with wear, unposed body language, lived-in props. It should look like one frame pulled from a finished film, not a poster, an advertisement or a portrait session.';
export const MODELS = [['gpt', 'ChatGPT'], ['gemini', 'Gemini'], ['mj', 'Midjourney'], ['flux', 'FLUX i inne'], ['ruch', 'Ruch (wideo)']];

export function prompt(s, model, withRef = true) {
  const k = parts(s), who = s.who.trim() || 'one person in ordinary, worn clothes', act = s.action.trim(), place = s.place.trim() || k.set[2];
  const cam = `${k.size[2]}, ${k.ang[1]}, ${k.lens[2]}, ${k.ap[2]}. The subject is ${k.face[1]}, ${k.spot[1]}.${s.roll ? ' The horizon is slightly tilted.' : ''}`;
  const lit = `${k.light[2]}${['gora', 'przod', 'kontra', 'dol'].includes(s.light) || !k.side ? '' : ' ' + k.side}; ${k.con[2]}${s.haze ? '; light haze in the air makes the beams visible' : ''}. Time: ${k.time[2]}.`;
  const cap = (x) => x[0].toUpperCase() + x.slice(1);
  if (model === 'mj') return `cinematic film still, ${k.size[2]} of ${who}${act ? ', ' + act : ''}, ${k.pose[2]}, ${k.people[2]}, ${place}, ${k.time[2]}, ${k.ang[1]}, ${k.face[1]}, ${k.spot[1]}, ${k.lens[2]}, ${k.ap[2]}, ${k.light[2]}, ${k.con[2]}, ${k.pal[3]}, ${k.tex[2]}, real skin texture, candid, understated --ar ${k.asp[2]} --raw --s 100`;
  if (model === 'ruch') return `Use the attached still as the first frame. Keep the face, wardrobe, set, light direction and colour exactly as they are.\n\nAction (${act || 'the character holds still, then makes one small decision'}): one continuous movement, natural speed, nothing else changes.\nCamera: ${s.texture === 'dokument' ? 'handheld from a fixed position with one small, late reframing' : 'very slow push-in, no more than ten percent closer by the end'}.\nPerformance: restrained, the emotion shows in the eyes and breathing first.\nNo cuts, no added people, no text, no music.\nLength: 5 seconds.`;
  const ref = withRef ? 'The attached grey 3D frame is a blocking reference. Match its composition, camera height, lens perspective, body position, scale of the figure in the frame and light direction precisely. Ignore its grey materials and mannequin look: replace them with real people, real places and real textures.\n\n' : '';
  const body = `Create a single photorealistic cinematic film still, ${k.asp[1].replace(',', '.')} aspect ratio.\n\nScene: ${who}${act ? ' – ' + act : ''}. ${cap(k.pose[2])}, ${k.people[2]}.\nPlace: ${place}.\nCamera: ${cam}\nLight: ${cap(lit)}\nColour: ${cap(k.pal[3])}.\nTexture: ${cap(k.tex[2])}.\n${s.feel ? `Intention: the viewer should feel this: ${s.feel}. Express it only through posture, distance and light, never through an exaggerated face.\n` : ''}\n${REAL}\nNo captions, no watermark, no black bars.`;
  if (model === 'flux') return `${cap(k.size[2])} of ${who}${act ? ', ' + act : ''}. ${cap(k.pose[2])}, ${k.people[2]}, in ${place}, ${k.time[2]}. ${cap(cam)} ${cap(k.light[2])}, ${k.con[2]}. ${cap(k.pal[3])}. ${cap(k.tex[2])}. Real skin texture, unposed, a frame from a finished film.`;
  if (model === 'gemini') return `${ref ? ref.replace('The attached grey 3D frame', 'Image 1 (the grey 3D frame)') : ''}${body}\nOutput: ${k.asp[3]} aspect ratio${k.asp[3] !== k.asp[2] && s.aspect !== '2.39' ? `, composed so it can be cropped to ${k.asp[1]}` : ''}.`;
  return ref + body;
}

export function operatorCard(s, cam, scene) {
  const k = parts(s), m = (x) => x.toFixed(1).replace('.', ',');
  return [
    `UJĘCIE: ${s.title || 'bez nazwy'}${scene ? `  (scena: ${scene})` : ''}`, '',
    `Widz ma poczuć: ${s.feel || '(uzupełnij, to najważniejsza linia)'}`, `Co się dzieje: ${s.action || '(uzupełnij)'}`, '',
    `Plan: ${k.size[1].toLowerCase()}. ${k.size[3]}`, `Obiektyw: ${s.lens} mm na pełnej klatce (Super 35: ok. ${Math.round(s.lens / 1.5)} mm)`, `Kamera: ok. ${m(cam.dist)} m od postaci, na wysokości ok. ${m(cam.pos.y)} m, ${k.ang[0]}`,
    `Głębia ostrości: ${k.ap[1]}`, `Postać: ${k.face[0]}, w kadrze: ${k.spot[0]}`, `Światło: ${k.light[1].toLowerCase()}, kontrast ${k.con[1].toLowerCase()}. ${k.light[3]}`, `Pora i miejsce: ${k.time[1].toLowerCase()}, ${s.place || k.set[1].toLowerCase()}`, `Kolor: ${k.pal[1].toLowerCase()}`, `Faktura: ${k.tex[1].toLowerCase()}`, `Format: ${k.asp[1]}`, '',
    'Obrazek jest propozycją nastroju i kompozycji. Jeśli widzisz prostszą drogę do tego samego uczucia, wygrywa uczucie.',
  ].join('\n');
}

export const FIXES = [
  ['Zły kadr albo kąt', 'Keep the character, wardrobe, set, light and colour exactly the same. Change only the camera so it matches the attached grey 3D frame: same shot size, same camera height, same position of the figure in the frame, same empty space. Do not zoom in on the face.'],
  ['Plastik, wygląd „z AI”', 'Keep the composition and light. Remove the synthetic look: bring back real skin with pores and uneven tone, natural hair with stray strands, wrinkles and wear in the fabric, dust and scratches on props, small asymmetries. Reduce sharpness, saturation and glow. It should feel accidental, like a frame pulled from rushes.'],
  ['Światło za płaskie', 'Keep everything else identical. Relight the scene with one motivated source only. Let the far side of the face fall into real shadow, darken the background by two stops, keep a single bright point in the frame. No fill light from the front.'],
  ['Inna twarz niż poprzednio', 'Use the attached reference photo as the identity of the character. Same face shape, eyes, nose, hairline, age and build. Keep the current composition, wardrobe, light and set. Change only the identity.'],
  ['Przesadzona mina', 'Keep everything identical except the expression. Relax the face completely. The character is trying not to show the emotion. The only trace of it is in the eyes and in slightly tense shoulders.'],
  ['Za ładnie, jak reklama', 'Keep the composition. Make it less beautiful: ordinary wardrobe, mixed practical light, a background that was not arranged for the camera, one distracting real-life object in the frame, a slightly imperfect crop.'],
  ['Zmień tylko jedną rzecz', 'Change only this: [WPISZ JEDNĄ RZECZ]. Everything else must stay pixel-for-pixel as close as possible: composition, face, wardrobe, light, colour, background.'],
  ['Kolejne ujęcie tej sceny', 'Create the next shot of the same scene. Same character identity, wardrobe, set, time of day, light sources and colour grade as in the attached image. New camera: [WPISZ PLAN I KĄT]. Respect the direction of the light and the screen direction of the character.'],
];
