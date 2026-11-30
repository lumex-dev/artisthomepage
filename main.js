// Kleine Helfer. Ohne JavaScript bleibt alles lesbar: die Vorstellung mit „Latest set“, die Orte der Gigs, ein Hinweis
// auf SoundCloud statt der Timeline.
// Die Seite baut Releases, kommende Gigs und die Timeline aus timeline.js. Was kommt und was war, entscheidet das
// heutige Datum.
document.documentElement.classList.add('js');

for (const el of document.querySelectorAll('[data-year]')) el.textContent = String(new Date().getFullYear());

/* ---------- Daten aus timeline.js ---------- */
const gigs = typeof GIGS === 'undefined' ? [] : GIGS;
const releases = typeof RELEASES === 'undefined' ? [] : RELEASES;

// „2026-09-05“ ist ein Tag, „2026-09“ ein Monat. Ein Monat zählt als sein Erster, angezeigt wird nur der Monat.
const parseDate = (text) => {
    const [y, m, d] = text.split('-').map(Number);
    return new Date(y, m - 1, d || 1);
};
const hasDay = (text) => text.split('-').length === 3;
const startOfToday = () => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
};
const newestFirst = (a, b) => parseDate(b.date) - parseDate(a.date);
const oldestFirst = (a, b) => parseDate(a.date) - parseDate(b.date);

// Feste Kürzel statt Intl: Browser schreiben sonst „Sept“ neben „Aug“, und die Spalte springt
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// Kommend: der ganze Tag („Sat 12 Dec 2026“). In der Timeline: Tag und Monat („12 Sep“) oder nur der Monat.
const whenUpcoming = (entry) => {
    const d = parseDate(entry.date);
    const month = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    return hasDay(entry.date) ? `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${month}` : month;
};
const whenShort = (entry) => {
    const d = parseDate(entry.date);
    return hasDay(entry.date) ? `${d.getDate()} ${MONTHS[d.getMonth()]}` : MONTHS[d.getMonth()];
};

const today = startOfToday();
const upcoming = gigs.filter((gig) => parseDate(gig.date) >= today).sort(oldestFirst);
const past = gigs.filter((gig) => parseDate(gig.date) < today).sort(newestFirst);
const sets = past.filter((gig) => gig.set);

/* ---------- Bausteine ---------- */
const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
};

const placeOf = (gig) => [gig.city, gig.note].filter(Boolean).join(' · ');

// Das SoundCloud-Zeichen, aus script.js der alten Seite übernommen
const SOUNDCLOUD_PATH =
    'M11.56,8.87V17H20.32V17C22.17,16.87 23,15.73 23,14.33C23,12.85 21.88,11.66 20.38,11.66C20,11.66 19.68,11.74 19.35,11.88C19.11,9.54 17.12,7.71 14.67,7.71C13.5,7.71 12.39,8.15 11.56,8.87M10.68,9.89C10.38,9.71 10.06,9.57 9.71,9.5V17H11.1V9.34C10.95,9.5 10.81,9.7 10.68,9.89M8.33,9.35V17H9.25V9.38C9.06,9.35 8.87,9.34 8.67,9.34C8.55,9.34 8.44,9.34 8.33,9.35M6.5,10V17H7.41V9.54C7.08,9.65 6.77,9.81 6.5,10M4.83,12.5C4.77,12.5 4.71,12.44 4.64,12.41V17H5.56V10.86C5.19,11.34 4.94,11.91 4.83,12.5M2.79,12.22V16.91C3,16.97 3.24,17 3.5,17H3.72V12.14C3.64,12.13 3.56,12.12 3.5,12.12C3.24,12.12 3,12.16 2.79,12.22M1,14.56C1,15.31 1.34,15.97 1.87,16.42V12.71C1.34,13.15 1,13.82 1,14.56Z';

function soundcloudLink(href, title) {
    const a = el('a', 'tl-sc');
    a.href = href;
    a.title = `Listen to ${title} on SoundCloud`;
    a.setAttribute('aria-label', `Listen to ${title} on SoundCloud`);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', SOUNDCLOUD_PATH);
    svg.append(path);
    a.append(svg);
    return a;
}

/*
 * Eine Zeile einer Liste (Releases, kommende Gigs): vorn das Datum, in der Mitte Titel und Ort, rechts „Listen ↗“,
 * wenn es eine Aufnahme gibt, oder „Visit ↗“ bei einer Seite zum Gig (`action`). Dann ist die ganze Zeile der Link.
 */
function row({ when, title, sub, href, badge, action = 'Listen' }) {
    const li = el('li', 'tl-item');
    const inner = href ? el('a', 'tl-row') : el('div', 'tl-row');
    if (href) inner.href = href;
    inner.append(el('span', 'tl-date', when));
    const body = el('span', 'tl-body');
    const head = el('b', null, title);
    if (badge) head.append(' ', el('span', 'tl-badge', badge));
    body.append(head);
    if (sub) body.append(el('small', null, sub));
    inner.append(body);
    if (href) {
        const listen = el('span', 'listen', `${action} `);
        const arrow = el('span', null, '↗');
        arrow.setAttribute('aria-hidden', 'true');
        listen.append(arrow);
        inner.append(listen);
    }
    li.append(inner);
    return li;
}

/* ---------- Kommende Gigs mit „Next“ ---------- */
// Die Liste der Releases bei Production ist seit 27.11.2026 weg; die Releases stehen in der Timeline
const upcomingList = document.querySelector('[data-timeline="upcoming"]');
if (upcomingList) {
    upcomingList.append(
        ...upcoming.map((gig, index) =>
            row({
                when: whenUpcoming(gig),
                title: gig.venue,
                sub: placeOf(gig),
                href: gig.set ?? gig.link,
                action: gig.set ? 'Listen' : 'Visit',
                badge: index === 0 ? 'Next' : null,
            })
        )
    );
    document.querySelector('[data-empty="upcoming"]')?.toggleAttribute('hidden', upcoming.length > 0);
}

/*
 * ---------- Die Timeline als Band ----------
 * Nach Moritz' Vorlage (27.11.2026): eine Linie, darauf je Gig ein Punkt, der Name darüber oder darunter. Seit dem
 * Abend ein durchgehendes Band über alle Jahre, seitlich zu scrollen (Moritz: „nicht untereinander, sondern als Scroll
 * wie ein Band in der Seite“); es öffnet beim Heute. Jeder Monat ist gleich breit, am Jahreswechsel steht die Zahl.
 * Ein Gig mit Aufnahme trägt das SoundCloud-Zeichen als Link; eine eigene Liste der Sets gibt es nicht mehr.
 *
 * `layoutBand` legt die Namen in Bahnen über und unter die Linie, damit sie sich nicht überdecken: von links nach
 * rechts, abwechselnd oben und unten, jeweils in die niedrigste Bahn, in der links genug Platz ist und der Strich durch
 * keinen Namen darunter geht. Geht das nicht, darf er kreuzen; der Name liegt dann darüber und verdeckt ihn.
 */
const band = document.querySelector('[data-timeline="band"]');

const LANE = 48; // Höhe einer Bahn: Datum und Name
const STEM = 18; // Abstand der ersten Bahn von der Linie
const BAND = 24; // die Monatsnamen unter der Linie
const GAP = 12; // Luft zwischen zwei Namen in derselben Bahn
const monthWidth = () => (matchMedia('(min-width: 761px)').matches ? 96 : 72);

/*
 * Auf dem Band stehen Gigs und Releases (seit 27.11.2026, Moritz: „ist ja nicht nur Set, ist ja auch Release von
 * Track“). Ein Release ist ein Eintrag wie ein Gig, mit seinem Titel als Name und `release: true`; sein Punkt ist eine
 * Raute, damit man es vom Set unterscheidet.
 */
const bandItems = [
    ...gigs,
    ...releases.map((release) => ({ date: release.date, venue: release.title, note: release.note, set: release.href, release: true })),
];

// Der erste Monat des Bands ist der Januar des frühesten Jahres, der letzte der Dezember des spätesten
const years = bandItems.map((item) => parseDate(item.date).getFullYear());
const firstYear = Math.min(...years, today.getFullYear());
const lastYear = Math.max(...years, today.getFullYear());
const monthCount = (lastYear - firstYear + 1) * 12;

// Lage auf dem Band in Monaten: Monat seit Beginn plus der Teil im Monat; ohne Tag die Mitte des Monats
const monthsFromStart = (date, dayKnown) => {
    const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    const inMonth = dayKnown ? (date.getDate() - 0.5) / daysInMonth : 0.5;
    return (date.getFullYear() - firstYear) * 12 + date.getMonth() + inMonth;
};

function timelineEvent(gig, isNext) {
    const future = parseDate(gig.date) >= today;
    const li = el('li', 'tl-event');
    // Sets und Tracks je in ihrer Farbe (27.11.2026, Moritz: „können wir Sets und Tracks in anderer Farbe darstellen und
    // in Legende anzeigen?“): ein Set ist ein Gig mit Aufnahme, ein Track ein Release
    if (gig.set && !gig.release) li.classList.add('is-set');
    if (gig.release) li.classList.add('is-release');
    if (future && !gig.release) li.classList.add('is-upcoming');
    if (isNext) li.classList.add('is-next');
    li.dataset.months = String(monthsFromStart(parseDate(gig.date), hasDay(gig.date)));
    // Wofür die Knöpfe der Legende ihn zeigen: Set, Track, kommend
    if (gig.set && !gig.release) li.dataset.set = '';
    if (gig.release) li.dataset.track = '';
    if (!gig.release) li.dataset.gig = '';
    if (future && !gig.release) li.dataset.upcoming = '';

    li.append(el('span', 'tl-dot'), el('span', 'tl-stem'));
    const label = el('span', 'tl-label');
    const when = el('span', 'tl-when', whenShort(gig));
    // „Track“ wie in der Legende (vorher „Release“)
    if (gig.release) when.append(' · Track');
    if (gig.city) when.append(` · ${gig.city}`);
    if (isNext) when.append(' · Next');
    // Mit einer Seite zum Gig (etwa ein Podcast) ist der Name der Link dorthin
    const name = el('span', 'tl-venue');
    if (gig.link && !gig.set) {
        const a = el('a', 'tl-link', gig.venue);
        a.href = gig.link;
        name.append(a);
    } else {
        name.append(gig.venue);
    }
    if (gig.set) name.append(' ', soundcloudLink(gig.set, gig.venue));
    label.append(when, name);
    if (gig.note) label.title = gig.note;
    // Beim Zeigen: das ganze Datum als Fähnchen auf der Linie, genau unter dem Punkt (27.11.2026, Moritz: „wenn ich
    // über einen Gig hovere, soll hervorgehoben werden, wo auf der Timeline er war, mit Datum“)
    const flag = el('span', 'tl-flag', whenUpcoming(gig));
    flag.setAttribute('aria-hidden', 'true');
    li.append(label, flag);
    return li;
}

function buildBand() {
    if (!band || !bandItems.length) return null;
    const track = el('div', 'tl-track');
    track.append(el('div', 'tl-axis'));

    // Die Monate unter der Linie; im Januar statt „Jan“ das Jahr, mit einer feinen Linie über die ganze Höhe
    const months = el('ol', 'tl-months');
    months.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < monthCount; i++) {
        const isJanuary = i % 12 === 0;
        const li = el('li', isJanuary ? 'is-year' : null, isJanuary ? String(firstYear + i / 12) : MONTHS[i % 12]);
        li.dataset.index = String(i);
        months.append(li);
    }
    track.append(months);

    const now = el('div', 'tl-today');
    now.dataset.months = String(monthsFromStart(today, true));
    now.append(el('span', null, 'Today'));
    track.append(now);

    const list = el('ul', 'tl-events');
    const nextGig = upcoming[0];
    list.append(...[...bandItems].sort(oldestFirst).map((item) => timelineEvent(item, item === nextGig)));
    track.append(list);
    band.append(track);
    return track;
}

/*
 * Mit Filter und wenigen Einträgen passt das ganze Band in die Breite, damit man alle auf einmal sieht (Moritz: „… und
 * ich alle sehe“). Bei vielen (alle Gigs) bleibt der Monat breit, sonst stapelten sich die Namen in zehn Bahnen.
 */
// Die gewählten Knöpfe der Legende, mehrere zugleich (27.11.2026: Sets und Tracks zusammen sind alles auf SoundCloud)
const activeFilters = new Set();
const FIT_MAX = 24;
const visibleEvents = (track) => [...track.querySelectorAll('.tl-event:not([hidden])')];
function currentMonthWidth(track) {
    if (activeFilters.size > 0 && visibleEvents(track).length <= FIT_MAX) {
        return Math.max(22, Math.floor((band.clientWidth - 56) / monthCount));
    }
    return monthWidth();
}

function layoutBand(track) {
    if (!track) return;
    const mw = currentMonthWidth(track);
    const width = monthCount * mw;
    track.style.width = `${width}px`;
    // Schmale Monate zeigen nur das Jahr, sonst stünden die Kürzel aufeinander
    track.classList.toggle('is-compact', mw < 44);
    for (const li of track.querySelectorAll('.tl-months li')) li.style.left = `${Number(li.dataset.index) * mw}px`;
    track.style.setProperty('--month', `${mw}px`);
    const now = track.querySelector('.tl-today');
    const todayX = Number(now.dataset.months) * mw;
    now.style.left = `${todayX}px`;

    const lastRight = { up: [], down: [] };
    let preferred = 'up';
    const placed = visibleEvents(track).map((ev) => {
        const x = Number(ev.dataset.months) * mw;
        ev.style.left = `${x}px`;
        const labelWidth = ev.querySelector('.tl-label').offsetWidth;
        // Am rechten Ende steht der Name links vom Punkt
        const flip = x + labelWidth > width;
        const left = flip ? x - labelWidth : x;
        const right = flip ? x : x + labelWidth;
        const stemFree = (side, lane) => {
            for (let below = 0; below < lane; below++) {
                if ((lastRight[side][below] ?? -Infinity) > x - 2) return false;
            }
            return true;
        };
        const find = (strict, maxLane) => {
            for (let lane = 0; lane < maxLane; lane++) {
                for (const side of [preferred, preferred === 'up' ? 'down' : 'up']) {
                    if ((lastRight[side][lane] ?? -Infinity) + GAP <= left && (!strict || stemFree(side, lane))) return { side, lane };
                }
            }
            return null;
        };
        const spot = find(true, 4) ?? find(false, 10) ?? { side: preferred, lane: 10 };
        lastRight[spot.side][spot.lane] = right;
        preferred = spot.side === 'up' ? 'down' : 'up';
        return { ev, flip, ...spot };
    });

    const lanesUp = Math.max(0, ...placed.filter((p) => p.side === 'up').map((p) => p.lane + 1));
    const lanesDown = Math.max(0, ...placed.filter((p) => p.side === 'down').map((p) => p.lane + 1));
    const axisY = lanesUp * LANE + STEM;
    track.style.setProperty('--axis-y', `${axisY}px`);
    track.style.height = `${axisY + BAND + lanesDown * LANE + STEM}px`;
    for (const p of placed) {
        p.ev.classList.toggle('up', p.side === 'up');
        p.ev.classList.toggle('down', p.side === 'down');
        p.ev.classList.toggle('flip', p.flip);
        const stem = p.side === 'up' ? STEM + p.lane * LANE : BAND + p.lane * LANE;
        p.ev.style.setProperty('--stem', `${stem}px`);
    }
    return todayX;
}

// Das Band öffnet beim Heute: das Heute etwa bei zwei Dritteln, damit Kommendes rechts daneben zu sehen ist
// Die Lage des Heute liest es vom Band selbst, damit „Today“ auch mit Filter (schmaleren Monaten) stimmt
const todayLeft = () => Math.max(0, parseFloat(band.querySelector('.tl-today')?.style.left || '0') - band.clientWidth * 0.65);
function showToday(track) {
    if (layoutBand(track) == null) return;
    band.scrollLeft = todayLeft();
    updateNav();
}

/*
 * Durch die Zeit reisen (27.11.2026, Moritz: „links rechts swipen … zurück in die Vergangenheit … ein bisschen
 * interaktiv“). Trackpad und Finger wischen von selbst. Dazu: mit der Maus ziehen, die Pfeile oben (je ein gutes Stück)
 * und „Today“ zurück zum Heute. Am Anfang und am Ende ist der Pfeil in die Richtung aus.
 */
const navButtons = {
    earlier: document.querySelector('[data-tl="earlier"]'),
    today: document.querySelector('[data-tl="today"]'),
    later: document.querySelector('[data-tl="later"]'),
};
function updateNav() {
    if (!band) return;
    const max = band.scrollWidth - band.clientWidth;
    if (navButtons.earlier) navButtons.earlier.disabled = band.scrollLeft <= 2;
    if (navButtons.later) navButtons.later.disabled = band.scrollLeft >= max - 2;
}
const step = () => Math.round(band.clientWidth * 0.7);
navButtons.earlier?.addEventListener('click', () => band.scrollBy({ left: -step(), behavior: 'smooth' }));
navButtons.later?.addEventListener('click', () => band.scrollBy({ left: step(), behavior: 'smooth' }));
navButtons.today?.addEventListener('click', () => band.scrollTo({ left: todayLeft(), behavior: 'smooth' }));
band?.addEventListener('scroll', updateNav, { passive: true });

// Mit der Maus ziehen. Ein Klick bleibt ein Klick: Erst ab ein paar Pixeln Bewegung wird gezogen, und dann öffnet das
// Loslassen über einem SoundCloud-Zeichen nicht aus Versehen das Set.
if (band) {
    let drag = null;
    let dragged = false;
    band.addEventListener('pointerdown', (event) => {
        if (event.pointerType !== 'mouse' || event.button !== 0) return;
        drag = { x: event.clientX, left: band.scrollLeft };
        dragged = false;
    });
    window.addEventListener('pointermove', (event) => {
        if (!drag) return;
        const dx = event.clientX - drag.x;
        if (!dragged && Math.abs(dx) < 5) return;
        dragged = true;
        band.classList.add('is-dragging');
        band.scrollLeft = drag.left - dx;
    });
    window.addEventListener('pointerup', () => {
        drag = null;
        band.classList.remove('is-dragging');
    });
    band.addEventListener(
        'click',
        (event) => {
            if (!dragged) return;
            event.preventDefault();
            event.stopPropagation();
            dragged = false;
        },
        true
    );
    // Kein Bild- oder Linkziehen des Browsers mitten im Band
    band.addEventListener('dragstart', (event) => event.preventDefault());
}

const track = buildBand();
showToday(track);

/*
 * Die Legende als Filter (27.11.2026): „Sets“, „Tracks“ und „Upcoming“ (bis zum Abend ein Knopf „On SoundCloud“ für
 * Sets und Releases zusammen). Jeder Knopf schaltet sich an und aus, mehrere zugleich zeigen alles, was zu einem passt;
 * keiner gewählt zeigt alle und springt zum Heute.
 */
const filterButtons = [...document.querySelectorAll('.tl-filter')];
function applyFilters() {
    if (!track) return;
    for (const button of filterButtons) button.setAttribute('aria-pressed', String(activeFilters.has(button.dataset.filter)));
    for (const li of track.querySelectorAll('.tl-event')) {
        li.hidden = activeFilters.size > 0 && ![...activeFilters].some((filter) => filter in li.dataset);
    }
    track.classList.toggle('is-filtered', activeFilters.size > 0);
    if (activeFilters.size === 0) {
        showToday(track);
        return;
    }
    layoutBand(track);
    // Vom ersten gezeigten Eintrag an, mit etwas Luft davor
    const xs = visibleEvents(track).map((li) => parseFloat(li.style.left));
    band.scrollLeft = xs.length ? Math.max(0, Math.min(...xs) - 40) : 0;
    updateNav();
}
for (const button of filterButtons) {
    button.addEventListener('click', () => {
        const filter = button.dataset.filter;
        if (activeFilters.has(filter)) activeFilters.delete(filter);
        else activeFilters.add(filter);
        applyFilters();
    });
}

// Neu legen, sobald die Schrift geladen ist (sie ändert die Breite der Namen) und wenn ein Monat breiter oder
// schmaler wird (Handy gegen Mac); ein Filter bleibt dabei stehen
const relayout = () => (activeFilters.size > 0 ? applyFilters() : showToday(track));
document.fonts?.ready.then(relayout);
matchMedia('(min-width: 761px)').addEventListener?.('change', relayout);

/* ---------- Vorstellung: „Next“ und „Latest set“ ---------- */
const heroLines = document.querySelector('[data-hero-lines]');
if (heroLines && (upcoming.length || sets.length)) {
    heroLines.replaceChildren();
    const line = (label, text, href, external) => {
        const p = el('p', 'latest');
        p.append(el('span', null, label));
        const a = el('a', null, text + ' ');
        a.href = href;
        const arrow = el('span', null, external ? '↗' : '↓');
        arrow.setAttribute('aria-hidden', 'true');
        a.append(arrow);
        p.append(a);
        return p;
    };
    if (upcoming[0]) {
        const next = upcoming[0];
        heroLines.append(line('Next', `${whenUpcoming(next)} · ${[next.venue, next.city].filter(Boolean).join(', ')}`, '#gigs', false));
    }
    if (sets[0]) heroLines.append(line('Latest set', sets[0].venue, sets[0].set, true));
    if (sets[0]) heroLines.append(playerFor(sets[0]));
}

/*
 * ---------- Der Player zum neuesten Set ----------
 * 30.11.2026, Moritz zu Q1 auf „SoundCloud Plays steigern“: „ja a, bau den Player ein“. Plays aus einem eingebetteten
 * Player zählen auf SoundCloud mit. Erst ein Klick lädt ihn: Bis dahin steht nur ein Knopf da, und die Seite lädt
 * nichts von Dritten (Privacy, Abschnitt 4). Der Player braucht den vollen Link (soundcloud.com/…); ein Kurzlink
 * (on.soundcloud.com/…) bekommt keinen, dann bleibt nur die Zeile „Latest set“ darüber.
 */
function playerFor(gig) {
    const box = el('div', 'sc-player');
    if (!gig.set.startsWith('https://soundcloud.com/')) return box;

    const button = el('button', 'sc-play');
    button.type = 'button';
    const icon = el('span', 'sc-icon', '▶');
    icon.setAttribute('aria-hidden', 'true');
    // Der Name steht schon in der Zeile darüber („Latest set“); so bleibt der Knopf auch bei 320 px in einer Zeile
    button.append(icon, el('span', null, 'Play the set here'));
    button.setAttribute('aria-label', `Play the set from ${gig.venue} here`);

    const note = el('p', 'sc-note', 'Loads the SoundCloud player. ');
    const privacy = el('a', null, 'Privacy');
    privacy.href = 'privacy.html#soundcloud';
    note.append(privacy);

    button.addEventListener('click', () => {
        const params = new URLSearchParams({
            url: gig.set,
            color: '#e07a52',
            auto_play: 'true',
            hide_related: 'true',
            show_comments: 'false',
            show_reposts: 'false',
            show_teaser: 'false',
            visual: 'true',
        });
        const frame = el('iframe', 'sc-frame');
        frame.src = `https://w.soundcloud.com/player/?${params}`;
        frame.title = `SoundCloud player: ${gig.venue}`;
        frame.allow = 'autoplay';
        box.replaceChildren(frame);
    });

    box.append(button, note);
    return box;
}

/*
 * ---------- Jeder Link nach draußen öffnet ein neues Tab ----------
 * 27.11.2026, Moritz: „bei jedem Klick auf ein Element open in new tab bitte“. An einer Stelle für alle, auch für die
 * Links, die das Skript oben baut. Sprünge innerhalb der Seite (#gigs) und Mail bleiben, wie sie sind.
 */
for (const a of document.querySelectorAll('a[href^="http"], a[href$=".pdf"]')) {
    a.target = '_blank';
    a.rel = 'noopener';
}

/*
 * ---------- Die DJ-Fotos blenden ineinander ----------
 * 27.11.2026, Moritz zu den Fotos aus „Diese Bilder eher als dj“: „eines oder mehrere davon“. Drei in einem Rahmen,
 * alle sechs Sekunden das nächste. Beim Zeigen mit der Maus bleibt es stehen; mit „Bewegung reduzieren“ bleibt das erste.
 */
for (const frame of document.querySelectorAll('[data-fade]')) {
    const images = [...frame.querySelectorAll('img')];
    if (images.length < 2 || !matchMedia('(prefers-reduced-motion: no-preference)').matches) continue;
    let index = 0;
    let paused = false;
    frame.addEventListener('mouseenter', () => (paused = true));
    frame.addEventListener('mouseleave', () => (paused = false));
    // Die übrigen schon laden, sobald der Rahmen in die Nähe kommt, damit das Überblenden nicht ins Leere geht
    for (const img of images) img.loading = 'eager';
    setInterval(() => {
        if (paused || document.hidden) return;
        images[index].classList.remove('is-on');
        index = (index + 1) % images.length;
        images[index].classList.add('is-on');
    }, 6000);
}

/* ---------- Sanftes Einblenden, nur wenn das System Bewegung erlaubt ---------- */
if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const targets = document.querySelectorAll('.split > *, .pair article, .gig-stack > *');
    const io = new IntersectionObserver(
        (entries) => {
            for (const e of entries) {
                if (!e.isIntersecting) continue;
                const target = e.target;
                target.classList.add('is-in');
                io.unobserve(target);
                // danach weg damit, sonst erbt der Hover-Effekt Dauer und Verzögerung
                setTimeout(() => {
                    target.classList.remove('reveal', 'is-in');
                    target.style.transitionDelay = '';
                }, 900);
            }
        },
        { rootMargin: '0px 0px -8% 0px' },
    );
    targets.forEach((target, i) => {
        target.classList.add('reveal');
        target.style.transitionDelay = `${(i % 3) * 70}ms`;
        io.observe(target);
    });
}
