// ---------- JOBS & AUSBILDUNG (externe Suche der Bundesagentur für Arbeit) ----------
// Quelle: offizielle Jobsuche der BA. Es werden nur reguläre externe Links verwendet –
// kein Scraping, kein Iframe, keine nicht freigegebenen Schnittstellen, keine fremden Logos.
const BA_JOBSUCHE_URLS = {
    minijobs: 'https://www.arbeitsagentur.de/jobsuche/suche?suchbereich=jobs&was=Minijob',
    ausbildung: 'https://www.arbeitsagentur.de/jobsuche/suche?suchbereich=ausbildung&was=Ausbildung',
    praktikum: 'https://www.arbeitsagentur.de/jobsuche/suche?suchbereich=praktika&was=Praktikum',
    stellenangebote: 'https://www.arbeitsagentur.de/jobsuche/suche?suchbereich=jobs&was=Stellenangebot',
    suche: 'https://www.arbeitsagentur.de/jobsuche/'
};

function jaCard(icon, tone, title, description, cta, url) {
    return `<article class="ja-card">
        <div class="ja-icon ja-icon--${tone}"><span class="material-icons" aria-hidden="true">${icon}</span></div>
        <h3 class="ja-card-title">${title}</h3>
        <p class="ja-card-desc">${description}</p>
        <a class="ja-cta ja-cta--${tone}" href="${url}" target="_blank" rel="noopener noreferrer">
            ${cta}<span class="material-icons ja-cta-icon" aria-hidden="true">arrow_forward</span>
        </a>
    </article>`;
}

function showJobsAusbildungScreen() {
    updateHeader('jobs-ausbildung');
    const main = document.getElementById('main-content');
    if (!main) return;
    main.innerHTML = `<div class="ja-page">
        <header class="ja-hero">
            <div class="ja-hero-art" aria-hidden="true">
                <span class="material-icons ja-hero-icon ja-hero-icon--1">work</span>
                <span class="material-icons ja-hero-icon ja-hero-icon--2">school</span>
            </div>
            <h2 class="ja-title">Jobs &amp; <span class="ja-title-accent">Ausbildung</span></h2>
            <p class="ja-lead">Finde passende Minijobs, Ausbildungsplätze, Praktika und weitere Stellenangebote. Entdecke neue berufliche Möglichkeiten über die offizielle Jobsuche der Bundesagentur für Arbeit.</p>
        </header>

        <div class="ja-grid">
            ${jaCard(
                'account_balance_wallet',
                'blue',
                'Minijobs',
                'Finde einen passenden Minijob und entdecke neue Möglichkeiten, nebenbei Geld zu verdienen.',
                'Minijobs finden',
                BA_JOBSUCHE_URLS.minijobs
            )}
            ${jaCard(
                'school',
                'green',
                'Ausbildung',
                'Entdecke Ausbildungsplätze und starte in dein Berufsleben.',
                'Ausbildungsplätze finden',
                BA_JOBSUCHE_URLS.ausbildung
            )}
            ${jaCard(
                'handshake',
                'blue',
                'Praktikum',
                'Sammle erste Berufserfahrungen und lerne verschiedene Berufe kennen.',
                'Praktika finden',
                BA_JOBSUCHE_URLS.praktikum
            )}
            ${jaCard(
                'assignment',
                'orange',
                'Stellenangebote',
                'Entdecke weitere berufliche Möglichkeiten und offene Stellen.',
                'Stellenangebote finden',
                BA_JOBSUCHE_URLS.stellenangebote
            )}
        </div>

        <section class="ja-official">
            <div class="ja-official-icon" aria-hidden="true"><span class="material-icons">real_estate_agent</span></div>
            <div class="ja-official-text">
                <h3>Offizielle Jobsuche der Bundesagentur für Arbeit</h3>
                <p>Du möchtest noch mehr Stellenangebote entdecken? Nutze die offizielle Jobsuche der Bundesagentur für Arbeit und finde passende Angebote.</p>
            </div>
            <a class="ja-official-cta" href="${BA_JOBSUCHE_URLS.suche}" target="_blank" rel="noopener noreferrer">
                Zur offiziellen Jobsuche<span class="material-icons ja-cta-icon" aria-hidden="true">open_in_new</span>
            </a>
        </section>

        <p class="ja-tip">
            <span class="material-icons" aria-hidden="true">info</span>
            Tipp: Die offizielle Jobsuche öffnet sich in einem neuen Tab. Du bleibst dabei auf MiniJob Finder.
        </p>
    </div>`;
}
