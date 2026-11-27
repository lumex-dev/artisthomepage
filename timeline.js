// Gigs, Sets und Releases von Moritz Minoa. Hier pflegst du sie, sonst nirgends (27.11.2026).
//
// Einen kommenden Gig eintragen: eine Zeile in GIGS mit dem Datum dazu, egal wo in der Liste. Die Seite sortiert
// selbst, zeigt kommende Gigs oben unter „Upcoming“ (den nächsten als „Next“, auch oben in der Vorstellung) und schiebt
// einen Gig am Tag danach von allein zu den vergangenen. Gibt es eine Aufnahme, kommt der Link als `set` dazu; dann
// steht der Gig auch unter den Sets bei DJing, mit „Listen ↗“.
//
//   { date: '2026-12-12', venue: 'Zur Gruam', city: 'Munich' },
//   { date: '2026-12-12', venue: 'Zur Gruam', city: 'Munich', note: 'Koraĵo night', set: 'https://soundcloud.com/…' },
//
// `date` ist JJJJ-MM-TT; ist nur der Monat bekannt, reicht JJJJ-MM. `note`, `set` und `link` sind freiwillig; `link`
// ist eine Seite zum Gig (etwa ein Podcast), solange es keine Aufnahme gibt.
// Die Releases unten stehen auch in der Timeline, mit dem SoundCloud-Zeichen wie die Sets.
// SoundCloud-Links ohne Anhang wie ?si=… oder ?in_system_playlist=… eintragen.
//
// Übernommen aus der alten Seite (script.js, Stand Juni 2026). Seit 27.11.2026 ohne Palais und ohne Downtempo
// (Moritz: „alles auf Techno ausrichten, Downtempo komplett raus“); Flowing Festival bleibt als Gig, nur ohne das
// Downtempo-Set. „Bahnwärther“ zu „Bahnwärter“ berichtigt. Lieberscholli am 07.03.2025 wie im Namen des Sets
// (die alte Liste hatte den 07.02.).

const GIGS = [
    { date: '2024-04-05', venue: 'Natraj Temple', city: 'Munich', note: 'Koraĵo', set: 'https://on.soundcloud.com/yEYBvfha71IDlNchyt' },
    { date: '2024-04-06', venue: 'Unterdeck', city: 'Munich' },
    { date: '2024-05-24', venue: 'Open Maiberg Air Festival', city: 'Karlstadt' },
    { date: '2024-06-20', venue: 'Bahnwärter Thiel', city: 'Munich' },
    { date: '2024-06-29', venue: 'Kulturstrand', city: 'Munich' },
    { date: '2024-07-04', venue: 'Südstadt', city: 'Munich' },
    { date: '2024-07-19', venue: 'Lehnbachs', city: 'Munich' },
    { date: '2024-07-20', venue: 'Kulturstrand', city: 'Munich' },
    { date: '2024-08-01', venue: 'Kontrast Festival', city: 'Augsburg', set: 'https://on.soundcloud.com/31FjeOE7zp6dSfHTSL' },
    { date: '2024-08-14', venue: 'Flowing Festival', city: 'Würzburg' },
    { date: '2024-09-13', venue: 'Festival am Waldrand', city: 'Pforzheim', set: 'https://on.soundcloud.com/WXegninYmjqDrvkXvK' },
    {
        date: '2024-09-21',
        venue: 'Bahnwärter Thiel',
        city: 'Munich',
        note: 'Koraĵo DJ showcase, closing',
        set: 'https://soundcloud.com/moritzminoa/korajo-dj-showcase-closing-moritz-minoa-bahnwarter-thiel-munchen-2024-09',
    },
    { date: '2024-10-31', venue: 'Zur Gruam', city: 'Munich' },
    { date: '2024-11-17', venue: 'Festival Playground', city: 'Bremerhaven' },
    { date: '2024-11-30', venue: 'Lieberscholli', city: 'Munich' },
    { date: '2024-12-31', venue: 'Zur Gruam', city: 'Munich' },
    { date: '2025-01-04', venue: 'Zur Gruam', city: 'Munich' },
    { date: '2025-01-24', venue: 'Zur Gruam', city: 'Munich' },
    { date: '2025-02-11', venue: 'Grauton Podcast #079', note: 'b2b MiCHA!', set: 'https://on.soundcloud.com/mk4QNVOSFWkE6ziWIv' },
    { date: '2025-03-07', venue: 'Lieberscholli', city: 'Munich', set: 'https://soundcloud.com/moritzminoa/2025-03-07-luis-m' },
    { date: '2025-03-22', venue: 'Forsthaus Mühltal', city: 'Starnberg', set: 'https://soundcloud.com/moritzminoa/2025-03-22-moritz-minoa-forsthaus' },
    { date: '2025-04-29', venue: 'Süss. War Gestern', city: 'Berlin' },
    { date: '2025-05-29', venue: 'Krachparade', city: 'Munich', note: 'Demo' },
    { date: '2025-05-30', venue: 'Zur Gruam', city: 'Munich' },
    { date: '2025-06-21', venue: 'Zur Gruam', city: 'Munich' },
    { date: '2025-07-05', venue: 'Legal', city: 'Munich' },
    {
        date: '2025-08-05',
        venue: 'Bucht der Träumer* Festival',
        city: 'Helenesee',
        note: 'Oniva b2b Moritz Minoa',
        set: 'https://soundcloud.com/moritzminoa/oniva-b2b-moritz-minoa-bucht-der-traumer-2025',
    },
    { date: '2025-08-09', venue: 'Süss. War Gestern', city: 'Berlin' },
    {
        date: '2025-09-05',
        venue: 'Festival am Waldrand',
        city: 'Pforzheim',
        note: 'Kuckucksnest, 119 to 133 BPM',
        set: 'https://soundcloud.com/moritzminoa/moritz-minoa-kuckucksnest-festival-am-waldrand-2025-09-119-133-bpm',
    },
    { date: '2025-10-03', venue: 'Bahnwärter Thiel', city: 'Munich' },
    // 2026 nach Moritz' Liste vom 27.11.2026 (ohne Palais). Ort nur, wo er feststeht.
    { date: '2026-01-23', venue: 'Zur Gruam', city: 'Munich' },
    { date: '2026-01-24', venue: 'Koraĵo Winterglow', city: 'Munich', set: 'https://on.soundcloud.com/sMaDOZXAGg8cTagBPi' },
    { date: '2026-01-24', venue: 'Bootshausrave', note: 'Afterall' },
    { date: '2026-04-11', venue: 'Lieberscholli', city: 'Munich', note: 'Koraĵo Panoptikum, b2b Sayuara' },
    { date: '2026-04-16', venue: 'Zur Gruam', city: 'Munich' },
    { date: '2026-06-13', venue: 'Private wedding' },
    { date: '2026-07-10', venue: 'Süss. War Gestern', city: 'Berlin' },
    { date: '2026-07-11', venue: 'Boat tour' },
    { date: '2026-07-25', venue: 'Rave Back to Roots' },
    // 2026 nicht mehr in Würzburg, sondern in Österreich (Moritz, 27.11.2026)
    { date: '2026-09-18', venue: 'Flowing Festival', city: 'Austria' },
    {
        date: '2026-09-19',
        venue: 'Bahnwärter Thiel',
        city: 'Munich',
        note: 'Koraĵo DJ showcase, closing, around 130 BPM',
        set: 'https://soundcloud.com/moritzminoa/moritz-minoa-bahnwaerter-thiel',
    },

    // Kommende Gigs nach Moritz' Liste vom 27.11.2026. Hochzeiten nur als „Private wedding“, ohne Namen.
    // Nur am 6. (Moritz, 27.11.2026; vorher stand auch der 5.). Koraĵo-Waffelstand auf dem Mondscheinexpress.
    {
        date: '2026-12-06',
        venue: 'Koraĵo Waffelstand',
        city: 'Munich',
        note: 'Mondscheinexpress at Bahnwärter Thiel',
        link: 'https://www.bahnwaerterthiel.de/mondscheinexpress/',
    },
    // Irgendwann im Mai; `link` führt zur Seite des Podcasts, bis es eine Aufnahme gibt (dann `set`)
    { date: '2027-05', venue: 'Serotonin Podcast', link: 'https://soundcloud.com/serotonin_cgn' },
    { date: '2027-05-08', venue: 'Zur Gruam', city: 'Munich' },
    { date: '2027-06-19', venue: 'Private wedding' },
    { date: '2027-07-10', venue: 'Zur Gruam', city: 'Munich' },
    { date: '2027-07-24', venue: 'Private wedding' },
    { date: '2027-10-08', venue: 'Zur Gruam', city: 'Munich' },
];

// Eigene Tracks, wie bei den Gigs: eine Zeile je Release. Monat aus dem Titel auf SoundCloud („… (2026-03)“).
// Endless Bound und Insane seit 27.11.2026 (Moritz: „unbedingt bei Productions diese mit aufnehmen“; Insane steht in
// seiner öffentlichen Liste „Own Productions“). Simultaneous Vibe (Downtempo) bleibt draußen.
const RELEASES = [
    // Privat auf SoundCloud, mit Moritz' geteiltem Link (s-…) für jeden hörbar (27.11.2026, Q3 b)
    { date: '2026-07', title: 'Instrumental', note: 'with Flanko', href: 'https://soundcloud.com/moritzminoa/10-12-flanko-moritz-minoa/s-qSgoDtD4XA5' },
    { date: '2026-03', title: 'Endless Bound', note: 'Techno', href: 'https://soundcloud.com/moritzminoa/ozonemastering2' },
    { date: '2026-01', title: 'Insane', note: 'Techno', href: 'https://soundcloud.com/moritzminoa/insane' },
    { date: '2025-10', title: 'Awaken', note: 'Techno', href: 'https://on.soundcloud.com/wXYEOKXcJOpfeQUwWG' },
    { date: '2025-10', title: 'Time', note: 'Techno', href: 'https://on.soundcloud.com/JVDrCksc0UmujuCisM' },
    // Privat auf SoundCloud (von außen „This track was not found“), darum noch aus. Titel und Monat fehlen; sobald der
    // Track öffentlich ist oder einen geteilten Link (s-…) hat, hier eintragen und die zwei Schrägstriche entfernen.
    // { date: '2026-', title: '…', note: 'Techno', href: 'https://soundcloud.com/moritzminoa/12_v008' },
];
