# IW Home — Landing page

Nuova landing one-page per **IW Home** (showroom di Reggio Emilia — *Materiali. Design. Casa.*).

## Stack

- HTML + CSS + JavaScript, **zero build**: si pubblica così com'è.
- Motion: [GSAP 3.13](https://gsap.com) (ScrollTrigger, SplitText — licenza standard gratuita) e
  [Lenis 1.3](https://lenis.darkroom.engineering) (MIT) per lo smooth scroll, inclusi in `assets/vendor/`
  (nessuna dipendenza da CDN esterni).
- Font: Kanit (titoli) + Nunito (testi), via Google Fonts — gli stessi del sito attuale.
- Immagini ottimizzate in WebP (`assets/img/`).

## Animazioni e interazioni

**Tutto il sito è in dark mode** (stessi colori, font e logo del brand). Il form "Richiedi un preventivo"
è scuro ad alto contrasto, con campi, etichette ed errori sempre leggibili.

**Header flottante**: barra compatta a pillola, sempre visibile, che si stringe leggermente allo scroll e
evidenzia la sezione in cui ti trovi. Su mobile il menu si apre come pannello sotto la barra.

**Forma che accompagna lo scroll**: una sfera con orbite (in stile SaaS) parte dalla hero e scende con
l'utente fino al footer, spostandosi da un lato all'altro della pagina; ruota in loop e "fluttua".

**Hero in stile SaaS, sempre "viva"**: luce di sfondo che respira, riflesso sul badge indirizzo e
un'anteprima dello showroom in una finestra "prodotto" con animazioni in loop (foto che si alternano
con zoom lento ed etichetta aggiornata, card "Il tuo progetto" che completa i passaggi
Briefing → Sviluppo → Consegna e ricomincia). I loop si fermano quando la hero non è visibile.

Resto del sito: smooth scroll (desktop) · pulsanti magnetici · luce che segue il mouse sulle card ·
icone che si disegnano · titoli rivelati riga per riga · parallax di immagini e numeri del processo ·
marquee guidato dalla velocità di scroll · manifesto che si illumina parola per parola · card servizi
impilate (desktop) · galleria showroom orizzontale bloccata allo scroll (desktop) · linea del processo
disegnata dallo scroll con punti che pulsano · FAQ animate · badge rotante nella CTA finale · footer con
wordmark "IW HOME" in grassetto che sale lettera per lettera · barra contatti fissa su mobile.
Nessun preloader e nessun cursore personalizzato. Tutte le card sono dritte e allineate.

**Performance**: le foto secondarie della hero si caricano dopo la pagina; i loop si fermano quando non
sono visibili; animazioni solo su proprietà GPU. Sui dispositivi deboli o con "risparmio dati" si attiva
automaticamente una modalità leggera (scroll nativo, niente sfocature, orb senza rotazioni).

Accessibilità: con *riduci movimento* attivo nel sistema operativo tutte le animazioni vengono
disattivate; senza JavaScript il sito resta completamente leggibile.

## Marketing e misurazione

- Struttura da landing ad alta conversione: promessa → vantaggi → prova sociale → FAQ → CTA finale.
- Dati strutturati Schema.org `HomeAndConstructionBusiness` + `FAQPage`.
- Ogni pulsante/CTA ha un attributo `data-track`: i click vengono inviati a `window.dataLayer`
  (evento `cta_click`, invio form `generate_lead`). Basta installare Google Tag Manager / GA4
  per misurare le conversioni, senza toccare il codice.

## Struttura

```
index.html            # pagina unica
assets/css/styles.css # design tokens + layout + animazioni
assets/js/main.js     # motion (GSAP/Lenis), menu, FAQ, lightbox, mappa, form, tracking
assets/vendor/        # gsap, ScrollTrigger, SplitText, lenis (minificati)
assets/img/           # logo, foto showroom, loghi partner, favicon, og-image
```

## Anteprima locale

```bash
python3 -m http.server 8080
```

Poi apri http://localhost:8080

## Deploy

È un sito statico: si pubblica così com'è su GitHub Pages, Netlify, Vercel, Cloudflare Pages
o su qualsiasi hosting (caricando i file nella root del dominio).

## Form contatti

Di default il form apre il programma di posta dell'utente con il messaggio già compilato
(destinatario `info@iwhome.it`). Per ricevere le richieste direttamente senza client email,
crea un endpoint (es. Formspree) e inseriscilo nell'attributo `data-endpoint` del `<form id="contact-form">`:

```html
<form id="contact-form" data-endpoint="https://formspree.io/f/XXXXXXX" ...>
```

## Da completare prima della messa online

- Pagine **Privacy** e **Cookie**: i link puntano ancora a quelle del sito attuale (`iwhome.it/privacy-policy/`, `iwhome.it/cookie/`).
- **P.IVA / ragione sociale** nel footer (obbligatoria per legge sui siti aziendali italiani).
- Verifica con il cliente delle categorie mostrate (marquee, galleria, scelte del form) e dei numeri (2K+ progetti, 20+ team, 300+ clienti, 4.5/5).
- Recensioni reali dei clienti (es. Google) da aggiungere come testimonianze: oggi non ce ne sono e non vanno inventate.
- Foto in alta risoluzione: le foto della galleria del sito attuale sono a 480px.
