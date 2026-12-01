# IW Home — Landing page

Nuova landing one-page per **IW Home** (showroom di Reggio Emilia — *Materiali. Design. Casa.*).

## Stack

- HTML + CSS + JavaScript vanilla, **zero dipendenze e zero build**.
- Font: Kanit (titoli) + Nunito (testi), via Google Fonts — gli stessi del sito attuale.
- Immagini ottimizzate in WebP (`assets/img/`).

## Struttura

```
index.html            # pagina unica
assets/css/styles.css # design tokens + layout + animazioni
assets/js/main.js     # header, menu mobile, reveal on scroll, contatori, lightbox, mappa, form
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
- Verifica con il cliente delle categorie mostrate (marquee, galleria, select del form) e dei numeri (2K+ progetti, 20+ team, 300+ clienti, 4.5/5).
