import { config, fields, collection, singleton } from '@keystatic/core';
import { block } from '@keystatic/core/content-components';

// Keystatic = the friendly editor on top of the content library.
// It writes plain Markdoc + images straight back into the repo, so the
// content stays an owned, portable asset (never locked into a platform).
//
// Storage mode is chosen automatically by environment:
//  • LOCAL dev (`npm run dev` → /keystatic): edits files on THIS computer.
//  • PRODUCTION (live site): GitHub mode — Alexandra logs in with GitHub and
//    her changes are committed straight to the repo, which auto-rebuilds the
//    site. This is what makes browser publishing (Pasul 3) work.
export default config({
  storage: import.meta.env.DEV
    ? { kind: 'local' }
    : { kind: 'github', repo: 'aromatool/alexandramaja' },
  ui: {
    brand: { name: 'Alexandra Maja' },
    navigation: {
      Conținut: ['biblioteca', 'atelier', 'ateliereOnline', 'vorbeDeLeac', 'oferteYoungLiving'],
      Pagini: ['home', 'despre', 'atelierPage', 'announcement', 'cartePage', 'vorbeDeLeacPage', 'promotiaPV'],
    },
  },
  // --- Pagini editabile (text din paginile „construite") ---
  // Doar TEXTUL e expus aici; designul, grilele și iconițele rămân în cod,
  // ca Alexandra să nu poată strica layout-ul din greșeală.
  singletons: {
    home: singleton({
      label: 'Pagina principală',
      path: 'src/content/pages/home',
      schema: {
        heroTitleLine1: fields.text({
          label: 'Hero — titlu (rândul 1)',
          defaultValue: 'Natură. Echilibru.',
        }),
        heroTitleAccent: fields.text({
          label: 'Hero — titlu accentuat (rândul 2, scris de mână)',
          defaultValue: 'Viață cu sens.',
        }),
        heroSub: fields.text({
          label: 'Hero — subtitlu',
          multiline: true,
        }),
        heroCta: fields.text({
          label: 'Hero — text buton',
          defaultValue: 'Intră în bibliotecă',
        }),
        heroPhoto: fields.image({
          label: 'Hero — poză de fundal (partea dreaptă)',
          directory: 'public/images/home',
          publicPath: '/images/home/',
        }),
        heroQuote: fields.text({
          label: 'Citat (caseta din colțul hero-ului)',
          multiline: true,
        }),
        benefits: fields.array(
          fields.object({
            title: fields.text({ label: 'Titlu' }),
            text: fields.text({ label: 'Text scurt' }),
          }),
          {
            label: 'Beneficii (banda cu iconițe)',
            itemLabel: (p) => p.fields.title.value || 'Beneficiu',
          }
        ),
        aboutTitle: fields.text({
          label: 'Bloc „Despre mine” — titlu',
          defaultValue: 'Despre mine',
        }),
        aboutText: fields.text({
          label: 'Bloc „Despre mine” — paragraf',
          multiline: true,
        }),
        aboutPhoto: fields.image({
          label: 'Bloc „Despre mine” — poză',
          directory: 'public/images/home',
          publicPath: '/images/home/',
        }),
        noutati: fields.array(
          fields.object({
            enabled: fields.checkbox({
              label: 'Activ (vizibil pe site)',
              description: 'Debifează ca să ascunzi cardul temporar, fără să-l ștergi.',
              defaultValue: true,
            }),
            tag: fields.text({ label: 'Etichetă (ex: Carte, Eveniment, Nou)' }),
            tagColor: fields.select({
              label: 'Culoare etichetă',
              options: [
                { label: 'Lavandă', value: 'lavender' },
                { label: 'Sage (verde)', value: 'sage' },
                { label: 'Teracotă', value: 'terracotta' },
                { label: 'De sărbători (cu acadea)', value: 'festive' },
              ],
              defaultValue: 'lavender',
            }),
            title: fields.text({ label: 'Titlu' }),
            text: fields.text({ label: 'Text scurt', multiline: true }),
            link: fields.text({ label: 'Link (ex: /carte)' }),
            linkLabel: fields.text({ label: 'Text link (ex: Vezi cartea)', defaultValue: 'Află mai mult' }),
            image: fields.image({
              label: 'Imagine (opțional)',
              directory: 'public/images/noutati',
              publicPath: '/images/noutati/',
            }),
          }),
          {
            label: 'Noutăți (secțiunea de pe homepage)',
            itemLabel: (p) => p.fields.title.value || 'Noutate',
          }
        ),
      },
    }),
    despre: singleton({
      label: 'Despre mine (pagina)',
      path: 'src/content/pages/despre',
      schema: {
        heroEyebrow: fields.text({
          label: 'Hero — etichetă',
          defaultValue: 'Despre Alexandra',
        }),
        heroTitle: fields.text({
          label: 'Hero — titlu',
          defaultValue: 'Bună, sunt Alexandra.',
        }),
        heroLead: fields.text({
          label: 'Hero — introducere (textul mare)',
          multiline: true,
        }),
        heroBody: fields.text({
          label: 'Hero — al doilea paragraf',
          multiline: true,
        }),
        heroPhoto: fields.image({
          label: 'Hero — poză portret (arcul din dreapta)',
          directory: 'public/images/despre',
          publicPath: '/images/despre/',
        }),
        story: fields.array(
          fields.object({
            kicker: fields.text({ label: 'Etichetă (deasupra titlului)' }),
            title: fields.text({ label: 'Titlu capitol' }),
            body: fields.text({
              label: 'Text (desparte paragrafele cu un rând gol)',
              multiline: true,
            }),
            photo: fields.image({
              label: 'Poză (opțional)',
              directory: 'public/images/despre',
              publicPath: '/images/despre/',
            }),
            alt: fields.text({ label: 'Descrierea pozei (accesibilitate)' }),
          }),
          {
            label: 'Capitole din poveste',
            itemLabel: (p) => p.fields.title.value || 'Capitol',
          }
        ),
        beliefsEyebrow: fields.text({
          label: 'Principii — etichetă',
          defaultValue: 'În ce cred',
        }),
        beliefsTitle: fields.text({
          label: 'Principii — titlu',
          defaultValue: 'Trei lucruri care nu se schimbă',
        }),
        beliefs: fields.array(
          fields.object({
            title: fields.text({ label: 'Titlu' }),
            text: fields.text({ label: 'Text', multiline: true }),
          }),
          {
            label: 'Principii',
            itemLabel: (p) => p.fields.title.value || 'Principiu',
          }
        ),
      },
    }),
    // --- Atelier (pagina): pozele editabile din pagina /atelier ---
    // Toate „plasturii" foto din pagina /atelier sunt editabili de aici. Dacă
    // un câmp e gol, în pagină rămâne caseta-placeholder cu nota respectivă.
    atelierPage: singleton({
      label: 'Atelier — pagina',
      path: 'src/content/pages/atelier-pagina',
      schema: {
        heroImage: fields.image({
          label: 'Poza mare din capul paginii (hero)',
          description:
            'Fotografie lifestyle: masă de lemn, plante proaspete și uscate, borcane cu macerate, ceramică, lumină caldă. Dacă e goală, se arată caseta-placeholder.',
          directory: 'public/images/atelier-pagina',
          publicPath: '/images/atelier-pagina/',
        }),
        heroImageAlt: fields.text({
          label: 'Descrierea pozei hero (accesibilitate)',
          description: 'Ce se vede în poză, într-o propoziție.',
        }),
        // Pozele pentru secțiunea „De la plantă la produs" (4 etape fixe).
        process: fields.object(
          {
            culeg: fields.object(
              {
                image: fields.image({
                  label: 'Poză',
                  directory: 'public/images/atelier-pagina',
                  publicPath: '/images/atelier-pagina/',
                }),
                alt: fields.text({ label: 'Descriere (accesibilitate)' }),
              },
              { label: '„Culeg" — poză' }
            ),
            pregatesc: fields.object(
              {
                image: fields.image({
                  label: 'Poză',
                  directory: 'public/images/atelier-pagina',
                  publicPath: '/images/atelier-pagina/',
                }),
                alt: fields.text({ label: 'Descriere (accesibilitate)' }),
              },
              { label: '„Pregătesc" — poză' }
            ),
            incerc: fields.object(
              {
                image: fields.image({
                  label: 'Poză',
                  directory: 'public/images/atelier-pagina',
                  publicPath: '/images/atelier-pagina/',
                }),
                alt: fields.text({ label: 'Descriere (accesibilitate)' }),
              },
              { label: '„Încerc" — poză' }
            ),
            creez: fields.object(
              {
                image: fields.image({
                  label: 'Poză',
                  directory: 'public/images/atelier-pagina',
                  publicPath: '/images/atelier-pagina/',
                }),
                alt: fields.text({ label: 'Descriere (accesibilitate)' }),
              },
              { label: '„Creez" — poză' }
            ),
          },
          { label: 'Pozele „De la plantă la produs"' }
        ),
        journalImage: fields.image({
          label: 'Poza „Din caietul meu"',
          description: 'Ex: un borcan de macerat lângă un caiet deschis.',
          directory: 'public/images/atelier-pagina',
          publicPath: '/images/atelier-pagina/',
        }),
        journalImageAlt: fields.text({
          label: 'Descrierea pozei „Din caietul meu"',
        }),
      },
    }),
    // --- Bara de anunț (sus, deasupra meniului) ---
    // Pentru lansări sau anunțuri temporare (carte nouă, Vorbe de leac etc.).
    // Nu e popup — stă discret sus și poate fi închisă. Dacă „Activă" e
    // debifat, nu apare deloc pe site.
    announcement: singleton({
      label: 'Bară de anunț (sus pe site)',
      path: 'src/content/pages/anunt',
      schema: {
        enabled: fields.checkbox({
          label: 'Activă (vizibilă pe site)',
          defaultValue: false,
        }),
        icon: fields.select({
          label: 'Iconiță',
          options: [
            { label: 'Carte', value: 'carte' },
            { label: 'Eveniment / Vorbe de leac', value: 'eveniment' },
          ],
          defaultValue: 'carte',
        }),
        eyebrow: fields.text({
          label: 'Etichetă mică',
          description: 'Ex: „Noutate", „Eveniment lunar".',
          defaultValue: 'Noutate',
        }),
        message: fields.text({
          label: 'Text anunț',
          description: 'Ex: „Cartea Alexandrei a apărut".',
        }),
        highlight: fields.text({
          label: 'Parte accentuată (opțional)',
          description:
            'Apare cu accent, cu alt scris. Ex: titlul cărții, sau „14 septembrie, cu dr. Deborah".',
        }),
        linkHref: fields.text({
          label: 'Link (unde duce anunțul)',
          description: 'Ex: /atelier — sau orice adresă completă (https://...).',
          defaultValue: '/atelier',
        }),
      },
    }),
    // --- Pagina cărții (precomandă) ---
    cartePage: singleton({
      label: 'Cartea — pagina',
      path: 'src/content/pages/carte',
      schema: {
        status: fields.select({
          label: 'Stadiu',
          options: [
            { label: 'Precomandă', value: 'precomanda' },
            { label: 'Disponibilă acum', value: 'disponibila' },
          ],
          defaultValue: 'precomanda',
        }),
        cover: fields.image({
          label: 'Coperta',
          directory: 'public/images/carte',
          publicPath: '/images/carte/',
        }),
        coverAlt: fields.text({
          label: 'Descrierea copertei (accesibilitate)',
        }),
        pitch: fields.text({
          label: 'Câteva rânduri despre carte',
          multiline: true,
          description: 'Apare sub titlu, pe pagină.',
        }),
        price: fields.text({
          label: 'Preț (text)',
          defaultValue: '',
        }),
        note: fields.text({
          label: 'Notă mică (opțional)',
          description: 'Ex: „Ajunge la tipar în 2 săptămâni".',
        }),
      },
    }),
    // --- Vorbe de leac — pagina (text general, nu ține de o ediție anume) ---
    vorbeDeLeacPage: singleton({
      label: 'Vorbe de leac — pagina',
      path: 'src/content/pages/vorbe-de-leac',
      schema: {
        showInMenu: fields.checkbox({
          label: 'Arată în meniu',
          description: 'Bifează când vrei să anunți public pagina „Vorbe de leac".',
          defaultValue: false,
        }),
        introTitle: fields.text({
          label: 'Titlu (sus pe pagină)',
          defaultValue: 'O discuție lunară despre sănătate, fără grabă',
        }),
        introText: fields.text({
          label: 'Descriere (sub titlu)',
          multiline: true,
          defaultValue:
            'În fiecare lună, invit pe cineva din domeniul sănătății — medici, nutriționiști, moașe — pentru o discuție așezată despre prevenție și stare de bine. Vorbe alese, cu grijă.',
        }),
      },
    }),
    // --- Promoția PV a lunii (pagina /oferte-young-living) ---
    // Young Living schimbă lunar cadourile oferite la fiecare prag de PV, dar
    // structura rămâne aceeași. „Cadouri" e un catalog plat — fiecare cadou
    // are propriul prag („de la ce PV se primește"), iar pagina calculează
    // singură ce apare la fiecare prag din „Praguri" (cumulativ, ca în
    // promoția reală: la un prag mai mare primești și cadourile de la
    // pragurile mai mici). Așa nu se repetă descrierea de mai multe ori.
    promotiaPV: singleton({
      label: 'Promoția PV a lunii',
      path: 'src/content/pages/promotia-pv',
      schema: {
        luna: fields.text({
          label: 'Luna promoției',
          description: 'Ex: „Decembrie 2026" — apare în titlul paginii.',
        }),
        titlu: fields.text({
          label: 'Titlu',
          description: 'Ex: „Descoperă noi orizonturi".',
        }),
        introducere: fields.text({
          label: 'Introducere',
          multiline: true,
        }),
        imagineGrup: fields.image({
          label: 'Poză cu toate cadourile (opțional)',
          directory: 'public/images/promotia-pv',
          publicPath: '/images/promotia-pv/',
        }),
        transportGratuitPV: fields.integer({
          label: 'Prag PV pentru transport gratuit (opțional)',
          description: 'Gol = nu arată nimic despre transport gratuit luna asta.',
        }),
        praguri: fields.array(
          fields.object({
            pv: fields.integer({ label: 'Prag PV' }),
            valoare: fields.text({
              label: 'Valoarea cadourilor la acest prag',
              description: 'Textul exact din materialul Young Living, ex: „283,24 €".',
            }),
          }),
          {
            label: 'Pragurile PV și valoarea cadourilor',
            description: 'Un rând per prag din materialul lunii — de la cel mai mare la cel mai mic.',
            itemLabel: (p) => (p.fields.pv.value ? `${p.fields.pv.value} PV` : 'Prag'),
          }
        ),
        cadouri: fields.array(
          fields.object({
            nume: fields.text({ label: 'Nume produs' }),
            marime: fields.text({ label: 'Mărime (opțional)', description: 'Ex: „5 ml", „100 g".' }),
            descriere: fields.text({ label: 'Descriere', multiline: true }),
            imagine: fields.image({
              label: 'Poză produs',
              directory: 'public/images/promotia-pv',
              publicPath: '/images/promotia-pv/',
            }),
            pvProrit: fields.integer({
              label: 'De la ce prag PV se primește',
              description: 'Cadoul apare automat la acest prag și la toate pragurile mai mari.',
            }),
            exclusivLoialitate: fields.checkbox({
              label: 'Exclusiv Recompense de Loialitate',
              description: 'Bifează dacă materialul spune că e doar pentru comenzi recurente (Loyalty Rewards), nu pentru comenzi unice.',
              defaultValue: false,
            }),
          }),
          {
            label: 'Catalogul de cadouri',
            description: 'Fiecare cadou o singură dată, cu pragul lui — nu-l repeta la fiecare prag.',
            itemLabel: (p) => p.fields.nume.value || 'Cadou',
          }
        ),
      },
    }),
  },
  collections: {
    // --- Atelierul Alexandrei (lucruri făcute cu mâna) ---
    // FUNDAȚIE pentru viitor. Pagina /atelier e ascunsă deocamdată. Aici e
    // modelul complet de produs; aproape totul e opțional, ca să poți publica
    // și cu date parțiale. Nu e magazin: „price" e text liber, nu există coș.
    atelier: collection({
      label: 'Atelier (produse & cărți)',
      slugField: 'title',
      path: 'src/content/atelier/*',
      format: { contentField: 'story' },
      entryLayout: 'content',
      columns: ['title', 'category'],
      schema: {
        title: fields.slug({
          name: { label: 'Nume' },
          slug: {
            label: 'Adresă (slug)',
            description: 'Se generează din nume. Folosit ulterior în link.',
          },
        }),
        category: fields.select({
          label: 'Categorie',
          options: [
            { label: 'Îngrijire & ritualuri', value: 'Îngrijire & ritualuri' },
            { label: 'Plante & preparate', value: 'Plante & preparate' },
            { label: 'Cărți', value: 'Cărți' },
          ],
          defaultValue: 'Îngrijire & ritualuri',
        }),
        shortDescription: fields.text({
          label: 'Propoziția de poveste (scurtă)',
          description: 'Un rând care apare sub nume în atelier. Cald, personal.',
          multiline: true,
          validation: { isRequired: true },
        }),
        images: fields.array(
          fields.object({
            image: fields.image({
              label: 'Fotografie',
              directory: 'public/images/atelier',
              publicPath: '/images/atelier/',
            }),
            alt: fields.text({ label: 'Descrierea pozei (accesibilitate)' }),
          }),
          {
            label: 'Fotografii',
            itemLabel: (p) => p.fields.alt.value || 'Fotografie',
          }
        ),
        ingredients: fields.array(fields.text({ label: 'Ingredient' }), {
          label: 'Ingrediente (opțional)',
          itemLabel: (p) => p.value || 'Ingredient',
        }),
        usage: fields.text({
          label: 'Cum se folosește (opțional)',
          multiline: true,
        }),
        storage: fields.text({
          label: 'Mod de păstrare (opțional)',
          description: 'ex: „Se păstrează la loc răcoros și ferit de razele soarelui."',
          multiline: true,
        }),
        batch: fields.text({
          label: 'Lot (opțional)',
          description: 'ex: „Lot mic de vară". Fără urgență agresivă.',
        }),
        season: fields.text({
          label: 'Sezon / ediție (opțional)',
          description: 'ex: „Ediție de toamnă".',
        }),
        price: fields.text({
          label: 'Preț (text, opțional)',
          description: 'Momentan doar informativ — nu există cumpărare pe site.',
        }),
        priceOriginal: fields.text({
          label: 'Preț întreg, înainte de reducere (opțional)',
          description:
            'Completează-l DOAR când e o reducere reală — apare tăiat, înaintea prețului de mai sus.',
        }),
        volume: fields.text({
          label: 'Cantitate (opțional)',
          description: 'ex: „50 ml", „100 g". Apare discret lângă preț.',
        }),
        availability: fields.select({
          label: 'Disponibilitate',
          description:
            'Nu „stoc". „Revine în sezon" / „În pregătire" păstrează produsul vizibil, cu un indicator blând.',
          options: [
            { label: 'Disponibil acum', value: 'available' },
            { label: 'Lot terminat — revine în sezon', value: 'seasonal' },
            { label: 'Următorul lot în pregătire', value: 'preparing' },
          ],
          defaultValue: 'available',
        }),
        returnLabel: fields.text({
          label: 'Indicator „revine" (doar dacă nu e disponibil)',
          description:
            'Scurt, editorial. Ex: „Revine odată cu păpădiile", „Revine la primăvară", „Așteptăm următoarea recoltă". Gol = text implicit.',
        }),
        returnMessage: fields.text({
          label: 'Mesaj „revine" (pe pagina produsului)',
          description:
            'Un paragraf cald care explică de ce lipsește acum. Ex: „Lotul din acest an s-a terminat. Următorul îl voi pregăti când pajiștile se vor umple din nou de galben." Gol = text implicit.',
          multiline: true,
        }),
        audience: fields.text({
          label: 'Pentru cine e (opțional)',
          description: 'Util mai ales la cărți. ex: „Pentru cei mici".',
        }),
        featured: fields.checkbox({
          label: 'În prim-plan',
          description: 'Bifat = apare primul și puțin mai mare.',
          defaultValue: false,
        }),
        order: fields.integer({
          label: 'Ordine (opțional)',
          description:
            'Numerele mai mici apar primele (ex. 1, 2, 3). Cele „în prim-plan" urcă oricum înaintea celorlalte. Gol = la urmă, alfabetic.',
        }),
        relatedArticles: fields.array(
          fields.relationship({
            label: 'Articol din Bibliotecă',
            collection: 'biblioteca',
          }),
          {
            label: 'Din caietul meu (articole legate)',
            itemLabel: (p) => p.value || 'Articol',
          }
        ),
        draft: fields.checkbox({
          label: 'Ciornă',
          description: 'Bifat = nu apare în atelier.',
          defaultValue: false,
        }),
        story: fields.markdoc({
          label: 'Poveste lungă (opțional)',
          description: 'Textul de pe viitoarea pagină a produsului. Nu e obligatoriu acum.',
        }),
      },
    }),
    // --- Vorbe de leac — edițiile ---
    // O intrare per ediție. Cele "Viitoare" apar pe pagina principală, cu
    // formular de înscriere; cele "Trecute" intră în arhivă, cu rezumat
    // (textul lung, mai jos) și galerie foto.
    vorbeDeLeac: collection({
      label: 'Vorbe de leac (ediții)',
      slugField: 'title',
      path: 'src/content/vorbe-de-leac/*',
      format: { contentField: 'recap' },
      entryLayout: 'content',
      columns: ['title', 'guestName', 'status'],
      schema: {
        title: fields.slug({
          name: { label: 'Tema ediției', description: 'Ex: „Creierul sub presiune".' },
          slug: {
            label: 'Adresă (slug)',
            description: 'Se generează din temă. Folosit în link (/vorbe-de-leac/...).',
          },
        }),
        status: fields.select({
          label: 'Stadiu',
          options: [
            { label: 'Viitoare', value: 'viitoare' },
            { label: 'Trecută', value: 'trecuta' },
          ],
          defaultValue: 'viitoare',
        }),
        registrationOpen: fields.checkbox({
          label: 'Înscrieri deschise',
          description: 'Doar pentru ediția viitoare. Debifează dacă s-au ocupat locurile.',
          defaultValue: true,
        }),
        guestName: fields.text({ label: 'Numele invitatei/invitatului' }),
        guestRole: fields.text({
          label: 'Ocupație',
          description: 'Ex: „medic neurolog".',
        }),
        poster: fields.image({
          label: 'Afiș / poză eveniment (opțional)',
          description: 'Afișul întreg al ediției — invitat, temă, dată, loc.',
          directory: 'public/images/vorbe-de-leac',
          publicPath: '/images/vorbe-de-leac/',
        }),
        posterAlt: fields.text({
          label: 'Descrierea afișului (accesibilitate)',
        }),
        date: fields.date({ label: 'Data' }),
        time: fields.text({
          label: 'Ora (opțional)',
          description: 'Ex: „18:00–21:00".',
        }),
        location: fields.text({
          label: 'Locul (oraș / adresă)',
        }),
        price: fields.text({
          label: 'Preț (text, opțional)',
          description: 'Ex: „150 lei" sau „Gratuit".',
        }),
        seats: fields.text({
          label: 'Locuri disponibile (opțional)',
          description: 'Ex: „30 de locuri" — capacitatea sălii.',
        }),
        description: fields.text({
          label: 'Descriere (pentru ediția viitoare)',
          multiline: true,
          description: 'Câteva fraze despre invitat și temă, pentru anunț.',
        }),
        gallery: fields.array(
          fields.object({
            image: fields.image({
              label: 'Fotografie',
              directory: 'public/images/vorbe-de-leac',
              publicPath: '/images/vorbe-de-leac/',
            }),
            alt: fields.text({ label: 'Descrierea pozei (accesibilitate)' }),
          }),
          {
            label: 'Galerie foto (pentru ediția trecută)',
            itemLabel: (p) => p.fields.alt.value || 'Fotografie',
          }
        ),
        draft: fields.checkbox({
          label: 'Ciornă',
          description: 'Bifat = nu apare pe site.',
          defaultValue: false,
        }),
        recap: fields.markdoc({
          label: 'Rezumat (ce s-a întâmplat, pentru ediția trecută)',
          description: 'Textul lung de pe pagina ediției — cum a fost, ce s-a discutat.',
        }),
      },
    }),
    // --- Oferte Young Living — pagina permanentă (/oferte-young-living) ---
    // Spre deosebire de Black Friday/Cyber Monday (campanii scurte, hardcodate
    // în pagină), aici Alexandra adaugă/scoate produse singură, lună de lună.
    oferteYoungLiving: collection({
      label: 'Oferte Young Living (produsele lunii)',
      slugField: 'title',
      path: 'src/content/oferte-young-living/*',
      format: { contentField: 'detalii' },
      entryLayout: 'content',
      columns: ['title', 'price', 'produsulLunii'],
      schema: {
        title: fields.slug({
          name: { label: 'Nume produs' },
          slug: {
            label: 'Adresă (slug)',
            description: 'Se generează din nume.',
          },
        }),
        cod: fields.text({
          label: 'Cod produs (SKU)',
          description: 'Ca să apară corect în comenzi și în Sheet.',
          validation: { isRequired: true },
        }),
        price: fields.text({
          label: 'Preț',
          validation: { isRequired: true },
        }),
        priceOriginal: fields.text({
          label: 'Preț întreg, înainte de reducere (opțional)',
          description: 'Completează-l DOAR când e o reducere reală — apare tăiat, înaintea prețului de mai sus.',
        }),
        note: fields.text({
          label: 'Notă scurtă (opțional)',
          description: 'Un rând sub nume — conținut, mărime sau orice vrei să scoți în evidență.',
          multiline: true,
        }),
        image: fields.image({
          label: 'Fotografie',
          directory: 'public/images/oferte-young-living',
          publicPath: '/images/oferte-young-living/',
        }),
        produsulLunii: fields.checkbox({
          label: 'Produsul lunii',
          description: 'Bifat = apare evidențiat, în secțiunea „Produsul lunii" de sus.',
          defaultValue: false,
        }),
        order: fields.integer({
          label: 'Ordine (opțional)',
          description: 'Numerele mai mici apar primele. Gol = la urmă, alfabetic.',
        }),
        draft: fields.checkbox({
          label: 'Ciornă',
          description: 'Bifat = nu apare pe pagină.',
          defaultValue: false,
        }),
        detalii: fields.markdoc({
          label: 'Detalii (opțional)',
          description: 'Descriere mai lungă, dacă vrei — nu e obligatorie.',
        }),
      },
    }),
    // --- Ateliere online (live pe Zoom, plătite prin Stripe) ---
    ateliereOnline: collection({
      label: 'Ateliere online',
      slugField: 'title',
      path: 'src/content/ateliere-online/*',
      format: { contentField: 'detalii' },
      entryLayout: 'content',
      columns: ['title', 'date', 'price', 'draft'],
      schema: {
        title: fields.slug({
          name: { label: 'Titlul atelierului' },
          slug: { label: 'Adresă (slug în URL)', description: 'Se generează din titlu.' },
        }),
        shortDescription: fields.text({
          label: 'Descriere scurtă',
          description: 'Una-două propoziții, apar în listă și sub titlu.',
          multiline: true,
          validation: { isRequired: true },
        }),
        image: fields.image({
          label: 'Fotografie',
          directory: 'public/images/ateliere-online',
          publicPath: '/images/ateliere-online/',
        }),
        date: fields.date({ label: 'Data atelierului', validation: { isRequired: true } }),
        time: fields.text({
          label: 'Ora de început (ora României)',
          description: 'Ex: „18:00".',
          validation: { isRequired: true },
        }),
        duration: fields.text({ label: 'Cât durează (opțional)', description: 'Ex: „aprox. 2 ore".' }),
        price: fields.text({ label: 'Preț', description: 'Ex: „120 lei".', validation: { isRequired: true } }),
        seats: fields.integer({ label: 'Număr de locuri (opțional)', description: 'Apare ca „grup mic, maxim N persoane". Limita reală se pune în linkul Stripe.' }),
        soldOut: fields.checkbox({
          label: 'Locurile s-au terminat',
          description: 'Bifat = butonul de rezervare dispare și apare un mesaj blând.',
          defaultValue: false,
        }),
        stripeLink: fields.text({
          label: 'Link de plată Stripe (Payment Link)',
          description: 'Gol = apare „Înscrierile se deschid în curând". Setează în Stripe adresa de după plată: https://alexandramaja.ro/ateliere-online/<slug-ul-de-sus>?rezervat=1',
        }),
        zoomRegisterLink: fields.text({
          label: 'Link de înregistrare Zoom (opțional)',
          description: 'Dacă îl completezi, apare după plată, ca omul să se înregistreze cu același email.',
        }),
        needs: fields.array(fields.text({ label: 'Ingredient / ustensilă' }), {
          label: 'Ce trebuie să aibă pregătit participantul',
          itemLabel: (p) => p.value || 'Element',
        }),
        recording: fields.checkbox({
          label: 'Participanții primesc înregistrarea',
          defaultValue: false,
        }),
        draft: fields.checkbox({
          label: 'Ciornă',
          description: 'Bifat = nu apare pe site.',
          defaultValue: false,
        }),
        detalii: fields.markdoc({
          label: 'Ce vom face (descriere lungă)',
          description: 'Povestea atelierului, ce vor învăța, cum decurge.',
        }),
      },
    }),
    // --- Articolele din Bibliotecă ---
    biblioteca: collection({
      label: 'Biblioteca (articole)',
      slugField: 'title',
      path: 'src/content/biblioteca/*',
      format: { contentField: 'content' },
      entryLayout: 'content',
      // Afișează și starea Ciornă direct în lista de articole.
      // Folosim coloana nativă Keystatic, nu stiluri fragile în admin.
      columns: ['title', 'draft', 'pubDate'],
      schema: {
        title: fields.slug({
          name: { label: 'Titlu' },
          slug: {
            label: 'Adresă (slug în URL)',
            description: 'Partea din link de după /biblioteca/. Se generează din titlu.',
          },
        }),
        description: fields.text({
          label: 'Descriere scurtă',
          description: 'Apare pe card și în rezultatele Google. O propoziție-două.',
          multiline: true,
          validation: { isRequired: true },
        }),
        pubDate: fields.date({
          label: 'Data publicării',
          defaultValue: { kind: 'today' },
          validation: { isRequired: true },
        }),
        updatedDate: fields.date({
          label: 'Data actualizării (opțional)',
        }),
        category: fields.select({
          label: 'Categorie',
          options: [
            { label: '🌿 Plante', value: 'Plante' },
            { label: '🌸 Aromaterapie', value: 'Aromaterapie' },
            { label: '🌞 Stil de viață', value: 'Stil de viață' },
            { label: '📚 Experiențe & Conferințe', value: 'Experiențe & Conferințe' },
            { label: '✍️ Jurnal', value: 'Jurnal' },
          ],
          defaultValue: 'Plante',
        }),
        readingTime: fields.text({
          label: 'Timp de citire (opțional)',
          description: 'ex: „5 min”',
        }),
        // Keystatic saves the cover in a per-article subfolder named after the
        // slug and writes the FULL public path into frontmatter, e.g.
        //   file:  public/images/biblioteca/<slug>/image.jpg
        //   value: /images/biblioteca/<slug>/image.jpg
        // Templates read that value directly as an <img src>. The article's
        // slug is appended automatically — do NOT put a {slug} placeholder here.
        image: fields.image({
          label: 'Imagine de copertă',
          directory: 'public/images/biblioteca',
          publicPath: '/images/biblioteca/',
        }),
        imageAlt: fields.text({
          label: 'Descrierea imaginii (pentru accesibilitate)',
        }),
        draft: fields.checkbox({
          label: 'Ciornă',
          description: 'Bifat = nu apare pe site. Debifează când e gata de publicat.',
          defaultValue: false,
        }),
        content: fields.markdoc({
          label: 'Conținut',
          // --- Blocuri de inserat oriunde în text ---
          // Alexandra apasă „+” în editor și inserează „Ghid de descărcat"
          // exact acolo unde vrea în articol (nu doar la final). Pe site,
          // blocul devine caseta cu formular de email + link de descărcare.
          components: {
            ghid: block({
              label: 'Ghid de descărcat (PDF)',
              description:
                'Casetă cu formular de email + link de descărcare. Cititorul lasă emailul, intră în „Scrisori de suflet" și primește pe loc PDF-ul. O poți pune oriunde în articol.',
              schema: {
                pdf: fields.file({
                  label: 'Fișier PDF',
                  description: 'Ghidul pe care îl primește cititorul.',
                  directory: 'public/ghiduri',
                  publicPath: '/ghiduri/',
                  validation: { isRequired: true },
                }),
                title: fields.text({
                  label: 'Titlul casetei (opțional)',
                  description: 'Gol = „Descarcă ghidul gratuit".',
                }),
                text: fields.text({
                  label: 'Textul casetei (opțional)',
                  description: 'Un rând-două de invitație. Gol = text implicit.',
                  multiline: true,
                }),
              },
            }),
          },
        }),
      },
    }),
  },
});
