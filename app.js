// ===================================================================
// Veritas Libera — App (Viacero kauz Edition)
// Single-page application, no dependencies
// ===================================================================

(() => {
  'use strict';

  // ─── State ────────────────────────────────────────────────
  let isAdmin = false;

  // ─── Case Data ────────────────────────────────────────────
  // Each case is a self-contained "unified article" with intro, figures, timeline, etc.
  const CASES = [
    {
      slug: 'gorila',
      emoji: '🦍',
      title: 'Kauza Gorila',
      period: '2005–2025',
      desc: 'Najväčšia politická korupčná aféra nezávislého Slovenska — 39 hodín odpočúvaných rozhovorov medzi politikmi biznismenami.',
      sections: {
        intro: `<p><strong>Kauza Gorila</strong> je najväčšia politická korupčná aféra na Slovensku v histórii nezávislého štátu. Zvuková nahrávka s názvom <em>"Gorila"</em> má približne <strong>39 hodín dĺžky</strong> a obsahuje diskusie medzi prominentnými politikmi a biznismenmi.</p>
        <p>Nahrávky boli vytvorené v rokoch <strong>2005–2006</strong> na Bratislavskom paneláku č. 18, kde bolo umiestnené odpočúvacie zariadenie SIS. Odpočúvanie bolo realizované <strong>bez súhlasu sudcu a bez legálneho podkladu</strong>.</p>
        <p>V novembri <strong>2011</strong> boli nahrávky anonymne zverejnené na internete, čo spustilo masívnu verejnú debatu a protestný pohyb. Podľa analýzy SME obsahuje nahrávka cca <strong>60 000 slovných výrazov</strong> medzi <strong>60 osobami</strong>.</p>
        <p>Hlavným nositeľom nahrávok bol <strong>Jaroslav Haščák</strong>, spoluzakladateľ skupiny Penta Investments.</p>`,
        sources_intro: '<a href="https://en.wikipedia.org/wiki/Gorilla_scandal" target="_blank" rel="noopener">Wikipedia</a> · <a href="https://www.sme.sk/c/23486331/zvukove-nahavky-gorila-pozrite-vsetko" target="_blank" rel="noopener">SME</a> · <a href="https://spectator.sme.sk/politics-and-society/c/gorilla-a-slovakian-political-scandal" target="_blank" rel="noopener">Slovak Spectator</a> · <a href="https://crimecases.in/post/gorilla-affair" target="_blank" rel="noopener">CrimeCases</a>',
        figures: [
          ['Robert Fico', 'predseda strany Smer-SD, dlhoročný premiér SR, objavuje sa na nahrávkach'],
          ['Jaroslav Haščák', 'spoluzakladateľ Penta Investments, hlavný nositeľ nahrávok'],
          ['František Határ', 'tajomník Roberta Fica, stretnutý s Haščákom 18. júna 2006'],
          ['Daniel Lipšic', 'minister vnútra, umožnil sprístupnenie nahrávok verejnosti'],
          ['Zoltán Varga', 'bývalý policajt, vlastník bytu č. 18 na paneláku'],
          ['Ľubomír Galko', 'bývalý minister obrany, podal trestné oznámenie v jan. 2012']
        ],
        timeline: [
          ['23. november 2005', 'Bratislavský krajský súd vydal rozsudok na odpočúvanie bytu č. 18.'],
          ['18. máj 2006', 'Druhý súdny rozsudok na odpočúvanie.'],
          ['18. jún 2006', 'Haščák sa stretol s Határom, ponúkol financovanie Smere.'],
          ['25. november 2011', 'Nahrávky anonymne uverejnené na internete.'],
          ['9. január 2012', 'Ľubomír Galko podal trestné oznámenie, Lipšic zriadil tím kriminalistov.'],
          ['27. január 2012', 'Prvý masívny protest proti Gorile na Námestí SNP v Bratislave. Banány na prezidentský palác, skandovanie "vlastizrada".', true],
          ['Marzec 2012', 'Voľby do NR SR — zásadný dopad kauzy.'],
          ['Október 2019', 'Zverejnenie audionahrávok na YouTube.'],
          ['Koniec 2020', 'Jaroslav Haščák obvinený zo súvislosti s Gorilou.'],
          ['December 2021', 'Obvinenia voči Haščákovi stiahnuté.'],
          ['September 2022', 'Obvinení ďalší účastníci.'],
          ['29. január 2025', 'Ústavný súd SR nariadil SIS zničiť všetky zvukové záznamy týkajúce sa Haščáka.', true],
          ['30. január 2025', 'Najvyšší súd SR zamietol odvolanie Haščáka.']
        ],
        financial: [
          'Na nahrávkach sa diskutuje platba <strong>500 000 €</strong> pre stranu Smer-SD.',
          'Haščák diskutoval odkazy peniazi cez účet Kancelária pre podporu nadácií.',
          'Ponuka zahŕňala neoficiálne financovanie pre ľudí, ktorí pomáhali v kampani.',
          'Návrh na získanie výhodných štátnych zakázok pre Penta.'
        ],
        courts: [
          ['Január 2012', 'Ústavný súd potvrdil, že odpočúvanie bolo povolené agentúrou SIS.'],
          ['2012', 'Ústavný súd zrušil mandáty na odpočúvanie bytu č. 18 ako nezákonné.'],
          ['21. jún 2022', 'ESĽP uznal porušenie článku 8 EHP — odpočúvanie "nie v súlade so zákonom".'],
          ['29. január 2025', 'Ústavný súd SR nariadil SIS zničiť všetky zvukové záznamy.'],
          ['30. január 2025', 'Najvyšší súd SR zamietol odvolanie Haščáka.']
        ],
        videoUrls: [
          ['bylUdU7VCW4', 'Fico a Haščák (59:17)', '"Dal by som si obyčajnú kolu." Rozprávajú o čistiacich procesoch v Smere po voľbách 2002.'],
          ['Ln70lp2fK3U', 'Výber z 39 hodín (01:40)', 'Čo sa bavia Fico s Haščákom na úvod stretnutia.'],
          ['fRnYZBaZfCI', 'Haščák & Határ — financovanie (12:22)', 'Neoficiálne peniaze pre Smer rozoberal Haščák s Határom, pobočníkom Roberta Fica.'],
          ['2KJ2Ufi8sTo', 'Haščák & Határ — obchody (31:46)', 'Haščák prosí Határa, aby odkomunikoval so šéfom jednu spoločnosť.'],
          ['02JUTjxaeec', 'Haščák & Fico od 29:30', 'Pasáž, ktorá zachytáva údajný rozhovor od 29 hodín 30 minút.']
        ]
      }
    },
    {
      slug: 'nastenkovy-tender',
      emoji: '📋',
      title: 'Nástenkový tender',
      period: '2006–2017',
      desc: 'Tender za 120 miliónov eur vypísaný len na nástenke ministerstva, vyhralo ho konzorcium firiem blízkych SNS.',
      videoUrls: [
        ["EbYbLbnoivg", "Nástenkový tender (MINISTRI)", "Reportáž Televízie JOJ k tendru za 120 miliónov eur, vypísanému len na nástenke ministerstva."],
        ["qE-tpavW2K0", "Odsúdený exminister Janušek: Necítim zodpovednosť", "Rozhovor Denníka N s Mariánom Janušekom, odsúdeným na 12 rokov."],
        ["fBDu5Fw-hrI", "Marián Leško: Ak budú Janušek a Štefanov odsúdení…", "Komentár novinára M. Leška (Trend) k verdiktu a role Ján Slotu."],
        ["QBAbRH0VZ_s", "Nástenkový tender opäť v akcii — tentokrát za 57 miliónov", "Igor Matovič (2023) poukazuje na analogický model tendra."]
      ],
      sections: {
        intro: `<p><strong>Kauza nástenkový tender</strong> je jedna z najkontroverznejších kauz prvej Ficovej vlády. Ministerstvo výstavby a regionálneho rozvoja (pod vedením SNS) vypísalo <strong>tender v hodnote približne 120 miliónov EUR</strong> (3,6 miliardy SKK) na informačné, poradenské a právne služby pri čerpaní eurofondov.</p>
        <p>Oznam o tendri sa mal objaviť len na <strong>malopribístupnej nástenke v uzavretej chodbe ministerstva</strong>. Súťaž nebola zverejnená vo Vestníku verejného obstarávania. Do tendra sa prihlásil jediný uchádzač — konzorcium firiem <strong>Zamedia a Avocat</strong> s belgickým partnerom European Consultants Organisation, blízke vtedajšiemu predsedovi SNS <strong>Jánovi Slotovi</strong>.</p>
        <p>Tender spôsobil nevýhodnosť zmluvy pre Slovensko aj EÚ. Európska komisia následne rozhodla, že milióny EUR Slovensku nepreplatí.</p>`,
        sources_intro: '<a href="https://sk.wikipedia.org/wiki/Nástenkový_tender" target="_blank" rel="noopener">Wikipedia SK</a> · <a href="https://www.cas.sk/clanok/766963/definitivny-verdikt-za-nastenkovy-tender-slotovi-ministri-idu-do-basy-tvrda-kritika-vysetrovatelov/" target="_blank" rel="noopener">Cas.sk</a> · <a href="https://www.teraz.sk/spravy/exministrov-za-sns-i-stefanova-a-m-ja/361324-clanok.html" target="_blank" rel="noopener">Teraz.sk</a> · <a href="https://www.aktuality.sk/clanok/777595/statna-tajomnicka-brunckova-pracovala-pre-advokatov-z-nastenkoveho-tendra-v-zivotopise-ich-neuvadza/" target="_blank" rel="noopener">Aktuality.sk</a>',
        figures: [
          ['Marián Janušek', 'minister výstavby (SNS), odsúdený na 12 rokov'],
          ['Igor Štefanov', 'riaditeľ ministerskej agentúry, odsúdený na 9 rokov'],
          ['Ján Slota', ' predseda SNS, firme blízke konzorcium vyhralo tender'],
          ['Katarína Bruncková', 'štátna tajomníčka, v minulosti pracovala pre firmu z tendera'],
          ['EK', 'Európska komisia, ktorá nepreplatila milióny EUR']
        ],
        timeline: [
          ['Máj 2007', 'Ministerstvo výstavby vypísalo tender za 120 mil. EUR len na nástenke. Víťaz: konzorcium Zamedia a Avocat.'],
          ['Apríl 2009', 'Úrad pre verejné obstarávanie konštatoval porušenie zákona. Premiér odvolal ministra Januška.'],
          ['Máj 2011', 'Polícia obvinila exministrov Mariána Januška aj Igora Štefanova.'],
          ['Oktober 2017', 'Špecializovaný trestný súd: Janušek na 12 rokov, Štefanov na 9 rokov.', true]
        ],
        financial: [
          'Hodnota tendera: <strong>120 miliónov EUR</strong> (3,6 miliardy SKK).',
          'EÚ nepreplatila milióny EUR, ktoré mali byť prevedené zo štrukturálnych fondov.',
          'EK po preverení konštatovala, že poskytnuté služby zo strany konzorcia boli predražené.',
          'Niektoré časti sumy neboli vynaložené v súlade so stanoveným účelom.'
        ],
        courts: [
          ['April 2009', 'ÚVO konštatoval porušenie zákona pri výbere dodávateľa.'],
          ['18. október 2017', 'ŠTS odsúdil Mariána Januška na 12 rokov, Igora Štefanova na 9 rokov.', true]
        ]
      }
    },
    {
      slug: 'sasanka',
      emoji: '👂',
      title: 'Kauza Sasanka',
      period: '2010–2012',
      desc: 'SMS komunikácia a videozáznamy z domu Mariana Kočnera medzi Richardom Sulíkom a Kočnerom o vládnom zákulisí.',
      videoUrls: [
        ["jTzf4opWy4c", "Tlačová beseda M. Kočnera o kauze Sasanka", "TA3, 28. 2. 2012 — Kočner reaguje na Sulíkove popretie komunikácie."],
        ["vbx6W5h7aNc", "Ako Kočner ovládal Slovensko", "Dokumentárna séria ABY SI VEDEL o Kočnerových väzbách na politikov."]
      ],
      sections: {
        intro: `<p><strong>Kauza Sasanka</strong> odhalila vzťahy medzi lídrom SaS <strong>Richardom Sulíkom</strong> a kontroverzným podnikateľom <strong>Marianom Kočnerom</strong>. Koncom januára 2012 sa na web dostali prepisy SMS správ z novembra 2010 a neskôr aj videozáznamy z Kočnerovho domu.</p>
        <p>Sulík v SMS správach preberal s Kočnerom záležitosti vládneho zákulia vrátane voľby generálneho prokurátora, situácie premiérky Radičovej a potenciálneho vymenenia Mikuláša Dzurindu. Kočner mal pomôcť Sulíkovi získať informácie o "zradcoch koalície".</p>
        <p>Sulík pravosť SMS správ pripustil, no spomenutie Radičovej či Trnku vyvracal. Video považoval za nakrútené bez jeho vedomia.</p>`,
        sources_intro: '<a href="https://hnonline.sk/focus/politika-s-spolocnost/1878799-kauza-sasanka" target="_blank" rel="noopener">HNonline</a> · <a href="https://www.pravda.sk/spravy/domace/clanok/386415-co-bola-kauza-sasanka" target="_blank" rel="noopener">Pravda</a> · <a href="https://sita.sk/richard-sulik-o-kauze-sasanka-klame-tvrdi-marian-kocner/" target="_blank" rel="noopener">SITA</a> · <a href="https://www.pravda.sk/spravy/domace/clanok/505475-zname-kauzy-mariana-kocnera" target="_blank" rel="noopener">Pravda — Kočnerove kauzy</a>',
        figures: [
          ['Richard Sulík', 'predseda SaS, predseda NR SR, komunikoval s Kočnerom cez SMS'],
          ['Marian Kočner', 'kontroverzný podnikateľ, dom v Sasanku bol miesto nahrávania'],
          ['Dobroslav Trnka', 'bývalý generálny prokurátor, cez Kočnera mal tlak naňho']
        ],
        timeline: [
          ['2. november 2010', 'SMS: Kočner – "Zdravím ťa pane. Tak hold sa nám to zajtra ukáže." Sulík odpovedá na voľbu GP.'],
          ['3. november 2010', 'SMS: Sulík hlási Kočnerovi výsledok hlasovania o generálnom prokurátorovi.'],
          ['Január 2012', 'Niečo na web umiestnilo prepisy SMS medzi Sulíkom a Kočnerom.', true],
          ['Február 2012', 'Objavili sa aj videozáznamy zo stretnutia Sulíka a Kočnera v dome v Sasanku.'],
          ['28. február 2012', 'Kočner tvrdí, že Sulík klame o kauze Sasanka.', true]
        ],
        financial: [],
        courts: []
      }
    },
    {
      slug: 'ct',
      emoji: '🏥',
      title: 'Kauza CT',
      period: '2014',
      desc: 'Nákup CT prístroja pre piešťanskú nemocnicu za dvojnásobnú cenu, ktorý stál ministorku Zvolenskú, predsedu Pašku aj Zmajkovičovú.',
      videoUrls: [
        ["qaLFyebdDN4", "Eva Horváthová ku kauze nákupu CT v Piešťanoch", "Vyjadrenie bývalej štátnej tajomníčky rezortu zdravotníctva k obžalobe."],
        ["5KgjSlkWOC0", "Paška sa pol hodinu skrýval pred novinármi", "Denník N — momentka, ako predseda NR SR unikal médiám počas kauzy CT."],
        ["H9rpiwrFB6k", "Tim Robbed: Ľudia ako Pavol Paška nezomierajú…", "Diskusný komentár k smrti P. Pašku (2020), spojovaného s firmou z tendra."]
      ],
      sections: {
        intro: `<p><strong>Kauza CT</strong> odhalila nákupy predraženého počítačového tomografu pre Nemocnicu Alexandra Wintera v Piešťanoch. Nemocnica si v roku 2012 vo verejnom obstarávaní vybrala CT prístroj od firmy Siemens za približne <strong>1 milión EUR</strong>, napokon ho však nekúpila.</p>
        <p>V marci 2014 bola opätovne otvorená súťaž. Tú vyhrala firma <strong>Medical Group</strong> za približne <strong>1,6 milióna EUR</strong> — teda o 600 000 EUR viac než predtým od Siemensa. Firma Medical Group mala v elektronickej aukcii len jedného konkurenta — nitriansku firmu Meditecona. Rozdiel v ponukách bol zhruba <strong>300 EUR</strong> (dve stotiny percenta).</p>
        <p>Po zverejnení okolností nákupu odišla z funkcie <strong>ministryňa zdravotníctva Zuzana Zvolenská</strong>, predsedníčka dozornej rady <strong>Renáta Zmajkovičová</strong> a predseda parlamentu <strong>Pavol Paška</strong>.</p>`,
        sources_intro: '<a href="https://www.cas.sk/spravy/domace-spravy/kauza-piestanskeho-ct-cka-nemocnica-zrusila-zmluvu-o-jeho-nakupe" target="_blank" rel="noopener">Cas.sk</a> · <a href="https://www.aktuality.sk/clanok/304225/kauza-ct-vysetrovatel-obvinil-v-pripade-piestanskej-nemocnice-osem-ludi/" target="_blank" rel="noopener">Aktuality.sk</a> · <a href="https://www.tyzden.sk/casopis/17553/kauza-ct-pol-roka-po/" target="_blank" rel="noopener">Týždeň</a> · <a href="https://e.dennikn.sk/386623/deviatou-obvinenou-kauze-ct-zena-ktora-pripravovala-tender/" target="_blank" rel="noopener">Denník N</a>',
        figures: [
          ['Zuzana Zvolenská', 'ministryňa zdravotníctva (Smer), odstúpila'],
          ['Pavol Paška', 'predseda NR SR (Smer), bývalý akcionár firmy Medical Group, odstúpil'],
          ['Renáta Zmajkovičová', 'podpredsedníčka NR SR a predsedníčka dozornej rady nemocnice, odstúpila'],
          ['Martin Senčák', 'vedúci služobného úradu SZ, skončil'],
          ['Medical Group', 'firma, ktorá vyhrala tender za 1,6 mil. EUR']
        ],
        timeline: [
          ['2012', 'Nemocnica zvolala verejné obstarávanie. Símtens vyhral za ~1 mil. EUR.'],
          ['Marec 2014', 'Nová súťaž vo Vestníku SR. Víťaz: Medical Group za ~1,6 mil. EUR.'],
          ['Október 2014', 'Zmluva o kúpe podpísaná 9. októbra.'],
          ['November 2014', 'Mediá reportujú predraženie. Nemocnica ruší zmluvu.', true],
          ['Koniec 2014', 'Rezignácia Zvolenskej, Zmajkovičovej aj Pašku.', true],
          ['2015', 'Vyšetrovateľ obvinil v kauze CT ôsmich ľudí pre obzvlášť závažný zločin.'],
          ['2016', 'Deviatou obvinenou žena, ktorá pripravovala tender.']
        ],
        financial: [
          'Cena CT prístroja: <strong>~1,6 milióna EUR</strong> (vs. predchádzajúca ponuka Siemensa za ~1 mil. EUR).',
          'Rozdiel v aukčných ponukách: <strong>cca 300 EUR</strong>.',
          'Nemocnica obnovila prevádzku staršieho demontovaného CT prístroja.'
        ],
        courts: [
          ['2015', 'Vyšetrovateľ obvinil ôsmich ľudí pre obzvlášť závažný zločin porušovania povinnosti.'],
          ['2016', 'Deviatou obvinenou žena pripravujúca tender.']
        ]
      }
    },
    {
      slug: 'vahostav',
      emoji: '🏗️',
      title: 'Kauza Váhostav',
      period: '2014–2016',
      desc: 'Stavebná spoločnosť Váhostav získala veľké diaľničné zákazky a išla do reštrukturalizácie. Státisíce firiem prišli o peniaze.',
      videoUrls: [
        ["W3ElQQg_w2s", "Juraj Široký, kauza Váhostav – praktiky Cosa Nostry", "Tlačová beseda Richarda Sulíka k reštrukturalizácii a role Juraja Širokého."],
        ["KKmxXI4XRK4", "Fico je zbabelec, zalezený v diere (kauza Váhostav)", "Igor Matovič (2015) kritizuje odkladanie pomoci oklamaným veriteľom."],
        ["uImwlqkcA0w", "Marián Moravčík: Kauza Váhostav je už len politika", "Diskusia Braňo Závodský Naživo o štátnom odkupe pohľadávok cez SRS."]
      ],
      sections: {
        intro: `<p><strong>Kauza Váhostav</strong> odhalila problematiku verejného obstarávania na Slovensku. Spoločnosť <strong>Váhostav – SK</strong> získala veľké štátne diaľničné zákazky, no v septembri <strong>2014</strong> sa dostala do reštrukturalizácie.</p>
        <p>Desiatky malých subdodávateľov a živnostníkov tak prišli o väčšinu peňazí za odvedenú prácu. Súd povolil reštrukturalizáciu a veriteľom hrozilo stratiť <strong>až 85 % pohľadávok</strong>.</p>
        <p>Vláda Roberta Fica nakoniec predstavila pomoc pre drobných veriteľov. Štát prisľúbil odkúpene ich pohľadávok za oveľa vyššiu sumu, než pôvodne navrhoval Váhostav. Opozícia návrh kritizovala, keďže majiteľ Juraj Široký bol dlhodobo považovaný za vplyvného muža v pozadí SMERu-SD.</p>`,
        sources_intro: '<a href="https://www.aktuality.sk/clanok/321629/v-kauze-vahostav-padli-tri-obvinenia/" target="_blank" rel="noopener">Aktuality.sk</a> · <a href="https://ec.europa.eu/competition/state_aid/cases1/202117/281686_2268568_212_5.pdf" target="_blank" rel="noopener">EU Commission — State Aid</a> · <a href="https://www.asb.sk/stavebnictvo/nestabilna-situacia-zvalcovala-trh-ako-na-tom-boli-a-su-mzdy" target="_blank" rel="noopener">ASB.sk</a>',
        figures: [
          ['Juraj Široký', 'majiteľ Váhostavu, dlhodobo považovaný za vplyvného muža v pozadí Smeru'],
          ['Robert Fico', 'premiér, ktorý najprv odmietol pomoc veriteľom, neskôr schválil štátnu intervenciu'],
          ['Ján Figeľ', 'nový minister dopravy (KDH), zrušil balíky PPP po zmene vlády'],
          ['SRS', 'Štátna rekštrukturalizačná spoločnosť, ktorá odkúpila pohľadávky']
        ],
        timeline: [
          ['Septembra 2014', 'Bratislavský okresný súd povolil reštrukturalizáciu zadlženej firmy Váhostav-SK.', true],
          ['Október 2014', 'Váhostav meškal s platením faktúr, dlhoval veriteľom vyše 100 mil. EUR.'],
          ['Marec 2015', 'Opoziční poslanci podali trestné oznámenie. Návrh na odškodnenie Fico najprv odmietol.', true],
          ['Máj 2015', 'Súd schválil reštrukturalizačný plán.'],
          ['September 2015', 'Veritelia mohli začať podávať žiadosti na odkup pohľadávok.'],
          ['2015–2016', 'SRS kúpila pohľadávky 467 veriteľov za ~12,6 mil. EUR.', true]
        ],
        financial: [
          'Váhostav-SK dlhoval veriteľom vyše <strong>100 miliónov EUR</strong>.',
          'Veritelia stratili až <strong>85 % pohľadávok</strong>.',
          'Štát kúpil pohľadávky 467 veriteľov za <strong>~12,6 mil. EUR</strong> cez SRS.'
        ],
        courts: [
          ['Október 2014', 'OK povolo reštrukturalizáciu Váhostavu-SK.'],
          ['Máj 2015', 'Súd schválil reštrukturalizačný plán.']
        ]
      }
    },
    {
      slug: 'basternak',
      emoji: '🏠',
      title: 'Kauza Bašternák / Bonaparte',
      period: '2016–2020+',
      desc: 'Podnikateľ Bašternák postavil komplex Bonaparte, kde dlhodobo býval Robert Fico. Kauza sa týkala fiktívnych obchodov s vratkou DPH.',
      videoUrls: [
        ["bIkVs6HyG3g", "Ochrankári mafie?! Fico, Kaliňák, Bašternák, Bonaparte", "Reportáž a diskusia Martina Daňa ku kauze Bonaparte a vratkám DPH."],
        ["IpJu1hEq0gY", "Igor Rattaj o oligarchoch, J&T a kauze Bašternák", "Rozhovor OSKISHOW o podnikateľských prepojeniach v kauze."],
        ["1Lgzgz13ILw", "Robert Fico nie je slobodný, je v zajatí oligarchov", "Igor Matovič o Ficovom podnájme u Bašternáka a daňových praktikách."]
      ],
      sections: {
        intro: `<p><strong>Kauza Bašternák</strong> nabrala politickú rovinu, keď sa ukázalo, že kontroverzný podnikateľ <strong>Ladislav Bašternák</strong> postavil luxusný bytový komplex <strong>Bonaparte</strong> v Bratislave, kde dlhodobo bývá vtedajší premiér <strong>Robert Fico</strong> v podnájme.</p>
        <p>Podozrenia sa týkali nákupu siedmich bytov v komplexe Five Stars Residence (postavenom Marianom Kočnerom) za neprimeranú cenu <strong>12 miliónov EUR</strong>. Firma BL 202 si následne uplatnila vratku DPH v hodnote <strong>2 miliónov EUR</strong> — štát ju vyplatil hoci existovali podozrenia z fiktívneho obchodu. Štát potom vyplatil ďalších <strong>6 miliónov EUR</strong> na vratkách DPH.</p>
        <p>Kauza dostala nový rozmer, keď sa ukázalo, že s Bašternákovou firmou obchodoval aj minister vnútra <strong>Robert Kaliňák</strong>.</p>`,
        sources_intro: '<a href="https://www.aktuality.sk/clanok/371776/fico-bude-byvat-v-dome-prestahuje-sa-z-bonaparte/" target="_blank" rel="noopener">Aktuality.sk</a> · <a href="https://www.ta3.com/slovensko/clanok/84704/policajti-zacali-stihanie-v-kauze-podnikatela-basternaka" target="_blank" rel="noopener">TA3</a> · <a href="https://www.topky.sk/cl/10/1615895/Najkontroverznejsi-podnikatel-na-Slovensku-prelomil-mlcanie--Basternak-o-biznise-so-smerakmi" target="_blank" rel="noopener">Topky</a> · <a href="https://www.aktuality.sk/clanok/qpPDRyR/rozsudok-v-kauze-bonaparte-mestsky-sud-v-bratislave-rozhodol-o-osude-obzalovanych/" target="_blank" rel="noopener">Aktuality.sk — rozsudok</a>',
        figures: [
          ['Ladislav Bašternák', 'podnikateľ, postavitel Bonaparte, právoplatne odsúdený za daňové podvody (5 rokov)'],
          ['Robert Fico', 'premieri, býval v byte Bašternáka v komplexe Bonaparte od roku 2012'],
          ['Robert Kaliňák', 'minister vnútra, v kauze spájaný s Bašternákom'],
          ['Ivan Piterka', 'obvinený v kauze Bonaparte'],
          ['Stanislav Plutko', 'obvinený v kauze Bonaparte']
        ],
        timeline: [
          ['Marec 2016', 'Trend a Denník N priniesli informáciu, že polícia odmietla vyšetrovať BL 202.', true],
          ['19. apríl 2016', 'Národná kriminálna agentúra začala trestné stíhanie v kauze Bašternák.'],
          ['21. december 2016', 'Vyšetrovanie zastavené policajným vyšetrovateľom.'],
          ['Marec 2016', 'Vyšetrovanie obnovené po verejnom tlaku.'],
          ['Február 2020', 'Obvinenie štyroch mužov vrátane Bašternáka — vratky DPH vo výške 900-tis. EUR.']
        ],
        financial: [
          'Kúpny obchod siedmich bytov: <strong>12 miliónov EUR</strong>.',
          'Uplatnená vratka DPH: <strong>2 milióny EUR</strong>.',
          'Dodatočná platba štátu: <strong>6 miliónov EUR</strong> na vratkách DPH.',
          'Fico platil za byt ~2 650 EUR mesačne.'
        ],
        courts: [
          ['April 2016', 'NKÁ začala trestné stíhanie.'],
          ['21. december 2016', 'Vyšetrovanie zastavené.'],
          ['Marec 2016', 'Vyšetrovanie obnované.', true],
          ['Február 2020', 'Obvinení 4 muži vrátane Bašternáka.'],
          ['Súdny verdikt', 'Mestský súd v Bratislave oslobodil všetkých troch obžalovaných vrátane Bašternáka.']
        ]
      }
    },
    {
      slug: 'kuciak',
      emoji: '🔪',
      title: 'Vražda Jána Kuciaka a Martiny Kušnírovej',
      period: '2018–2023+',
      desc: 'Vražda investigatívneho novinára a jeho snúbenice, najväčšie protesty od roku 1989. Objavila sieť Kočnerových väzieb na politiku.',
      videoUrls: [
        ["AVP22QmG6OM", "Rozhodnutie Najvyššieho súdu SR vo veci vraždy Kuciaka", "Záznam verejného vyhlásenia rozsudku Najvyššieho súdu."],
        ["8zMoQWpHQE8", "Súd rozhoduje o Marianovi Kočnerovi a Alene Zsuzsovej", "Priamy prenos Aktuality.sk z odvolacieho konania."],
        ["-lb5UOnZkWI", "Kočner a nahrávka s vyhrážkami Jánovi Kuciakovi", "ICJW — momentka z pojednávania, keď sa v sieni ozvala táto nahrávka."],
        ["BwlHz2JY_do", "Andruskó dostal 15 rokov", "SME — informácia o rozsudku pre Andruskóho."],
        ["MshtIOvVT-0", "Mimoriadne štúdio TA3: Šesť rokov od vraždy Jána a Martiny", "Zhrnutie stavu kauzy šesť rokov od únosu."]
      ],
      sections: {
        intro: `<p><strong>Vražda Jána Kuciaka a Martiny Kušnírovej</strong> je najmrasnejší zločin na novinárovi na modernom Slovensku a zároveň bod zlomu v politickej historie. Ján Kuciak bol investigatívny novinár pracujúci pre <strong>Denník N</strong>, Martina Kušnírová jeho snúbenica.</p>
        <p>Vrahovia ich zastrelili <strong>21. februára 2018</strong> vo Veľkej Mači v okrese Galanta. Marček strieľal, Szabó bol v aute ako odvádzáč. Obaja utrpeli smrtelné zranenia — Martinu Kušnírovú usmrtil streľbou do hlavy, Jána Kuciaka dvoma výstrelmi do hrude.</p>
        <p>Táto vražda viedla k <strong>najväčším protestom od roku 1989</strong>, demisii Roberta Fica a Roberta Kaliňáka a následnému odhaleniu rozsiahlej siete Kovnerovych kontaktov na politiku, sudcovia a prokuratory. Vyšetrovanie komunikácie Kočnera v aplikácii Threema odhalilo pokusy ovplyvňovať sudcov, prokuratúru a políciu.</p>`,
        sources_intro: '<a href="https://sk.wikipedia.org/wiki/Vražda_Jána_Kuciaka_a_Martiny_Kušnírovej" target="_blank" rel="noopener">Wikipedia SK</a> · <a href="https://www.aktuality.sk/clanok/764094/od-vrazdy-jana-a-martiny-az-po-zaverecne-reci-ako-vyzeralo-vysetrovanie-a-sudny-proces-chronologia/" target="_blank" rel="noopener">Aktuality.sk — Chronológia</a> · <a href="https://www.topky.sk/cl/10/1963343/Chronologia-pripadu-vrazdy-Jana-Kuciaka-a-Martiny-Kusnirovej" target="_blank" rel="noopener">Topky.sk</a> · <a href="https://juzneslovensko.parameter.sk/sk/vyberova-chronologia-kauzy-vrazdy-j-kuciaka-m-kusnirovej-sudnych-verdiktov" target="_blank" rel="noopener">Parameter.sk — Verdikt</a>',
        figures: [
          ['Ján Kuciak', 'investigatívny novinár Denníka N, 27 rokov, zavraždený'],
          ['Martina Kušnírová', 'snúbenica Jána Kuciaka, 27 rokov, zavraždená'],
          ['Marian Kočner', 'podnikateľ, obvinený z objednávky vraždy, Threema komunikácia'],
          ['Miroslav Marček', 'vrah — vystrieľal obe obete, odsúdený na 25 rokov'],
          ['Tomáš Szabó', 'komplic (odvádzáč), odsúdený na 25 rokov'],
          ['Alena Zsuzsová', 'prostredníčka, spolupracovala s políciou, odsúdená na 25 rokov'],
          ['Zoltán Andruskó', 'podnikateľ, obvinený, spolupráca s políciou'],
          ['Robert Fico', 'premiér, po vraždach odstúpil'],
          ['Robert Kaliňák', 'minister vnútra, po vraždách odstúpil']
        ],
        timeline: [
          ['5. február 2018', 'Obvinení z vraždy si prišli pozrieť dom vo Veľkej Mači.'],
          ['21. február 2018', 'Vražda Jána Kuciaka a Martiny Kušnírovej vo Veľkej Mači (20:21).', true],
          ['27. február 2018', 'Masívne protesty "Za slušné Slovensko" po celom Slovensku.', true],
          ['28. september 2018', 'Polícia obvinila Szabóa, Marčeka, Andruskóa a Zsuzsovú z úkladnej vraždy.'],
          ['30. september 2018', 'Všetci štyria obvinení išli do väzby.'],
          ['1. október 2018', 'Prokurátor oznamil, že objednávka vraždy bola za 50 000 EUR + odpustenie 20 000 EUR dlhu.', true],
          ['4. marec 2019', 'Marián Kočner obvinený z objednávky vraždy.', true],
          ['August 2019', 'Denník N zverejnil správy z Threemy Mariana Kočnera.', true],
          ['Máj 2020', 'Prvýkrát čítali správy z Threemy na súde.'],
          ['30. apríl 2020', 'Senát ŠTS zahrnul správy z Threemy do dokazovania.', true]
        ],
        financial: [
          'Odmena vrahov: <strong>50 000 EUR</strong> + odpustenie <strong>20 000 EUR</strong> dlhu.'],
        courts: [
          ['28. september 2018', 'Obvinení Szabó, Marček, Andruskó a Zsuzsová.'],
          ['4. marec 2019', 'Kočner obvinený z objednávky vraždy.'],
          ['August 2019', 'Zverejnenie správ z Threemy.'],
          ['2020+','Súdny proces prebieha — čítanie správ z Threemy ako dôkaz.', true],
          ['[Verdikt]', 'Alena Zsuzsová — 25 rokov, Miroslav Marček — 25 rokov, Tomáš Szabó — 25 rokov, Zoltán Andruskó — 15 rokov.']
        ]
      }
    },
    {
      slug: 'ktag',
      emoji: '💰',
      title: 'Daňová kauza KTAG',
      period: '2017–2024',
      desc: 'Prešovská firma Andreja Kisku krátila dane v súvislosti s nákladmi na jeho prezidentskú kampaň. Kiska je právoplatne odsúdený.',
      videoUrls: [
        ["eZXxwXAvfNs", "Kauza, v ktorej mal byť Fico oholený o milióny, je pochovaná", "Nadácia Zastavme korupciu — stav daňového prípadu KTAG."],
        ["BNCRDAiiToI", "Lukratívny flek pre kozmetičku a koniec najslávnejšej dane", "360tka — súhrn kauzy KTAG a jej skonca bez obvinenia."]
      ],
      sections: {
        intro: `<p><strong>Kauza KTAG</strong> sa týka daňového podvodu rodinnej firmy KTAG, s.r.o., Poprad, spojená s exprezidentom <strong>Andrejom Kiskom</strong>. Firma bola obvinená z neoprávneného uplatnenia nároku na vrátenie nadmerného odpočtu DPH v súvislosti s účtovaním nákladov na Kiskovu predvolebnú kampaň.</p>
        <p>Kauza prepukla v roku <strong>2017</strong>, keď anonym zverejnil dokumenty z Finančnej správy ohľadom daňovej kontroly v KTAG. Tie boli predmetom daňového tajomstva.</p>
        <p>Kiska zaplatil svoju kampaň v hodnote <strong>1,3 milióna EUR</strong> z vlastných peňazí, ktoré požičal svojej spoločnosti. Neskôr KTAG daňový úrad spochybnil oprávnenosť vratky DPH v sume 146 000 EUR. Firma spornú sumu nakoniec doplatila vrátane penále.</p>`,
        sources_intro: '<a href="https://www.teraz.sk/slovensko/najvyssi-sud-odmietol-dovolanie-a-k/1010024-clanok.html" target="_blank" rel="noopener">Teraz.sk</a> · <a href="https://www.ta3.com/slovensko/clanek/1082559/exprezident-kiska-prehral-dalsi-pravny-boj-najvyssi-sud-odmietol-jeho-mimoriadny-opravny-prostriedok" target="_blank" rel="noopener">TA3</a> · <a href="https://www.startitup.sk/exprezident-kiska-je-vinny-verdikt-je-definitivny/" target="_blank" rel="noopener">StartItUp</a> · <a href="https://zssambra.sk/blog/kiska-uplatnil-narok-vratenie-dph/" target="_blank" rel="noopener">ZSS Ambra</a>',
        figures: [
          ['Andrej Kiska', 'exprezident SR (2014–2019), organizátor daňového podvodu'],
          ['Eduard Kučkovský', 'konateľ firmy KTAG, spoluobžalovaný'],
          ['KTAG s.r.o.', 'firmu Andreja Kisku, Poprad']
        ],
        timeline: [
          ['2013–2014', 'KTAG uplatňuje neoprávnenú vratku DPH ~155 000 EUR súvislosti s kampaňou.'],
          ['2014', 'Daňový úrad spochybňuje oprávnenosť vratky DPH v sume 146 000 EUR. Penále: 15 543 EUR.'],
          ['Február 2017', 'Anonym zverejnil dokumenty z Finančnej správy o daňovej kontrole v KTAG.', true],
          ['Oktober 2023', 'Okresný súd Poprad uznal Kisku vinným z pokračujúceho daňového podvodu.', true],
          ['Október 2024', 'Krajský súd v Prešove: Kiska na jednoročný trest s podmienečným odkladom.', true],
          ['November 2024', 'Najvyšší súd zamietol dovolanie Kisku.', true]
        ],
        financial: [
          'Sporná vratka DPH: <strong>cca 155 000 EUR</strong>.',
          'Penále vyrubené firme: <strong>15 543 EUR</strong>.',
          'Kampaň: <strong>1,3 milióna EUR</strong>.']
        ,
        courts: [
          ['Október 2023', 'Okresný súd Poprad: Kiska vinný z pokračujúceho daňového podvodu.'],
          ['31. október 2024', 'Krajský súd v Prešove: jednoročný trest s podmienečným odkladom na 2 roky.', true],
          ['24. november 2024', 'Najvyšší súd zamietol dovolanie Kisku. Verdikt je právoplatný.', true]
        ]
      }
    },
    {
      slug: 'pandemicka-obstaravania',
      emoji: '💉',
      title: 'Pandemické verejné obstarávania',
      period: '2020–2022',
      desc: 'Nákupy antigénových testov cez firmy bez histórie, vakcíny Sputnik V bez súťaží, netransparentné podmienky.',
      videoUrls: [
        ["lEe4Z2wTgDM", "Matovič víta Sputnik V na košickom letisku", "Február 2021 — symbolický prilet ruskej vakcíny na Slovensko."],
        ["LICMpybq608", "Matovič vysvetľoval Sputnik (úplná tlačovka)", "SME — takmer dvojhodinová tlačovka o okolnostiach nákupu a vrátenia vakcíny."],
        ["hoLrtZwN39Q", "NKÚ SR: kontrola nákupu, skladovania a likvidácie vakcín", "Prednes výsledku kontroly NKÚ k pandemickej vakcinačnej stratégii."],
        ["30OY7m97Gzs", "STVR: Pandémia covidu — tajné zmluvy, miliardové nákupy", "Diskusia Odpovede (2026) k netransparentným pandemickým obstarávaniam."],
        ["o1BwOzvilzU", "NKÚ — kauza továrne na vakcíny v Malackách", "Richard Sulík o kontrole dotácií na plánovanú fabriku vakcín."]
      ],
      sections: {
        intro: `<p>Počas pandémie COVID-19 boli opakovane kritizované nákupy <strong>antigénových testov</strong>, ochranných pomôcok a vakcín za <strong>netransparentných podmienok</strong>. Mnohé zakázky neboli vyhlásené v štandardnom súťažnom konaní.</p>
        <p>Zvlášť problematické boli nákupy cez malé firmy <strong>bez predchádzajúcej histórie</strong> a <strong>vakcínu Sputnik V</strong>, ktorú Slovensko nakúpilo bez štandardných súťaží a za politicky motivovaných podmienok.</p>
        <p>Kritici upozorňovali, že tieto nákupy obišli základné princípy verejného obstarávania — transparentnosť, súťažnosť a overenie schopnosti dodávateľa.</p>`,
        sources_intro: '<a href="https://www.sme.sk/" target="_blank" rel="noopener">SME</a> · <a href="https://aktuality.sk/" target="_blank" rel="noopener">Aktuality.sk</a> · <a href="https://dennikn.sk/" target="_blank" rel="noopener">Denník N</a>',
        figures: [
          ['Igor Matovič', 'premiér (OĽANO), zavádzal lockdown a nákupy'],
          ['Eduard Heger', 'ministier zdravotníctva, zodpovedný za nákupy vakcín'],
          ['Robert Mach', 'vedúci kúpneho centra pri Ministerstve zdravotníctva'],
          ['Marek Praženský', 'podnikateľ spájaný s nákupom antigénových testov']
        ],
        timeline: [
          ['Marec 2020', 'Začiatok pandémie. Slovensko začína s urgentnými nákupmi OOPP.', true],
          ['April 2020', 'Nákup antigénových testov cez firmy bez predchádzajúcej histórie.', true],
          ['Júl 2021', 'Sputnik V — nákup vakcíny bez súťaže.', true],
          ['August 2021', 'Zverejnenie informácií o nadhodnotených zákazkách testov.', true],
          ['2021–2022', 'Opakované výzvy po revízii pandemických zakázok.']
        ],
        financial: [
          'Nákup antigénových testov cez firmy bez histórie.',
          'Vakcína Sputnik V nakúpená bez štandardnej súťaže.',
          'Kritika nadhodnotených cien a chýbajúcej transparentnosti.'
        ],
        courts: []
      }
    },
    {
      slug: 'vojna-v-policii',
      emoji: '⚔️',
      title: 'Vojna v polícii a paragraf 363',
      period: '2020–2024',
      desc: 'Konflikt medzi NAKA a ŠP proti SIS a GP. Manipulácia so svedkami, účelové stíhania a masívne využívanie § 363 na zrušovanie obvinení.',
      videoUrls: [
        ["mUOhBn7VpEo", "Rozuzlenie bez rozuzlenia | Michal Aláč", "Kanal1 — rozhovor s bývalým riaditeľom SIS o kauze a jej zastavení."],
        ["HkYz1ajskHc", "Rozuzlenie — krytie čurillovcov alebo zneužívanie SIS?", "Kanal1 — rozhovor s exšéfom SIS Vladimírom Pčolinským."],
        ["nXMr6Dyfimw", "Vladimír Pčolinský: Podľa Klimenta sú všetci hlúpi…", "Rozhovor M. Šramovej o paragrafe 363 a vojne v polícii."]
      ],
      sections: {
        intro: `<p><strong>"Vojna v polícii"</strong> označuje otvorený konflikt medzi vyšetrovateľmi <strong>NAKA</strong> a <strong>Úradom špeciálnej prokuratúry</strong> (ŠP) na jednej strane a vedením <strong>Slovenskej informačnej služby</strong> (SIS) a časťou <strong>Generálnej prokuratúry</strong> (GP) na strane druhej.</p>
        <p>Obe strany sa navzájom obviňovali z <strong>manipulácie svedkov</strong>, účelových stíhaní a politického ovplyvňovania vyšetrovania exponovaných kauz.</p>
        <p>Súčastou sporu bolo aj časté využívanie <strong>§ 363 Trestného poriadku</strong> generálnym prokurátorom <strong>Marošom Žilinkom</strong> na zrušenie obvinení v exponovaných kauzách — čo umožnilo občanom uniknúť spravodlivosti.</p>`,
        sources_intro: '<a href="https://www.aktuality.sk/" target="_blank" rel="noopener">Aktuality.sk</a> · <a href="https://dennikn.sk/" target="_blank" rel="noopener">Denník N</a> · <a href="https://www.sme.sk/" target="_blank" rel="noopener">SME</a>',
        figures: [
          ['Maroš Žilinka', 'generálny prokurátor (ŠP), časté využitie § 363 na zrušovanie obvinení'],
          ['Daniel Lipšic', 'predseda NAKA, konflikt so SIS a GP'],
          ['Peter Thumann', 'riaditeľ SIS, konflikt s NAKA a ŠP'],
          ['Alexander Nemec', 'náčelník NAKA, svedok v konflikte medzi zložkami'],
          ['NR SR', 'Parlament, ktorý diskusiu sledoval a pripravoval legislatívne zmeny']
        ],
        timeline: [
          ['2020–2022', 'Prepuknutie otvoreného konfliktu medzi vyšetrovateľmi NAKA/ŠP a SIS/GP.', true],
          ['2020+', 'Obojstranné obvinenia z manipulácie svedkov a účelových stíhaní.'],
          ['2022–2023', 'Maroš Žilinka používa § 363 na zrušovanie obvinení v exponovaných kauzách.', true],
          ['2023–2024', 'Debata o nutnosti reformy prokuratúry a policajných zložiek.'],
          ['2024', 'Zrušenie Úradu špeciálnej prokuratúry ako "finále vojny".', true]
        ],
        financial: [],
        courts: []
      }
    },
    {
      slug: 'zrusenie-sps',
      emoji: '🏛️',
      title: 'Zrušenie ŠP a novela Trestného zákona',
      period: '2024',
      desc: 'Skrátené legislatívne konanie: zníženie trestných sadzieb, skrat premlčania a zrušenie Úradu špeciálnej prokuratúry — masívne protesty a kritika EK.',
      videoUrls: [
        ["4y6CpSpD-vs", "Zastavme ich! Siedmy protest naživo z Námestia SNP", "Aktuality.sk — živý prenos proti zrušeniu ÚŠP a novele Trestného zákona."],
        ["lTqbC_dMtlM", "Masívne protesty proti zmene trestných zákonov a rušeniu ÚŠP", "Martin Daňo — davová reportáž z protestných akcií."],
        ["kXw8IRoB7SU", "Opozičný protest proti vládnej novele Trestného zákona", "HNtelevízia — reportáž z protestu."]
      ],
      sections: {
        intro: `<p>Vláda Roberta Fica presadila v <strong>skrátenom legislatívnom konaní</strong> radikálne zmeny v trestných kódexoch a zrušením <strong>Úradu špeciálnej prokuratúry</strong> (ŠP).</p>
        <p>Zmeny zahŕňali <strong>zníženie trestných sadzieb</strong> za majetkovú a ekonomickú trestnú činnosť, <strong>skrátenie premlčacích lehot</strong> a zrušenie ŠP — inštitúcie vytvorenej špeciálne na vyšetrovanie korupcie a organizovaného zločinu.</p>
        <p>Tieto kroky vyvolali <strong>masívne protesty</strong> opozície a verejnosti, ako aj silnú <strong>kritiku Európskej komisie</strong> a medzinárodných organizácií za podporu spravedlnosti.</p>`,
        sources_intro: '<a href="https://www.aktuality.sk/" target="_blank" rel="noopener">Aktuality.sk</a> · <a href="https://dennikn.sk/" target="_blank" rel="noopener">Denník N</a> · <a href="https://www.ta3.com/" target="_blank" rel="noopener">TA3</a>',
        figures: [
          ['Robert Fico', 'premiér (Smer), presadzoval skrátené legislatívne konanie'],
          ['Peter Pellegrini', 'minister vnútra, podpora zmien'],
          ['Maroš Žilinka', 'generálny prokurátor, zrušenie ŠP znamenalo zrušenie jeho úradu'],
          ['Európska komisia', 'kritizovala zmeny ako krok späť v boji proti korupcii']
        ],
        timeline: [
          ['2024', 'Vláda Robertica Fica presadzuje zmeny v skrátenom legislatívnom konaní.'],
          ['2024', 'Zníženie trestných sadzieb za majetkovú a ekonomickú trestnú činnosť.', true],
          ['2024', 'Skrátenie premlčacích lehôt pre mnoho trestných činov.', true],
          ['2024', 'Zrušenie Úradu špeciálnej prokuratúry.', true],
          ['2024', 'Masívne protesty opozície a verejnosti naprieč Slovenskom.', true],
          ['2024', 'Kritika zo strany Európskej komisie a zahraničných inštitúcií.']
        ],
        financial: [],
        courts: []
      }
    }
  ];

  // ─── Router ───────────────────────────────────────────────
  function handleRoute() {
    const hash = window.location.hash || '#/';
    
    if (hash.startsWith('#/fact/')) {
      renderFactDetail();
    } else if (hash === '#/admin') {
      renderAdminLogin();
    } else if (hash === '#/login-success') {
      isAdmin = true;
      renderAdminDashboard();
    } else if (hash === '/kauzy' || hash === '#/kauzy') {
      renderKauzyIndex();
    } else if (hash.startsWith('#/kauzy/')) {
      renderCaseArticle(hash);
    } else if (hash === '#/about') {
      renderAboutPage();
    } else {
      renderHomePage();
    }
    
    updateNav();
  }

  function updateNav() {
    document.querySelectorAll('.nav-link').forEach(link => {
      link.setAttribute('aria-current', 'false');
      if (link.dataset.route === currentHash()) {
        link.setAttribute('aria-current', 'true');
      }
    });
  }

  function currentHash() {
    return window.location.hash || '#/';
  }

  // ─── Helper: build article HTML ──────────────────────────
  function buildArticleHTML(caseData, showVideos) {
    const cs = caseData.sections;
    const vids = cs.videoUrls || (caseData.videoUrls || []);
    let html = '';

    // Intro
    html += `<section class="article-section fade-in-up"><h2 class="heading-md">Úvod</h2>${cs.intro}<p class="text-small"><strong>Zdroje:</strong> ${cs.sources_intro}</p></section>`;

    // Figures
    html += `<section class="article-section fade-in-up"><h2 class="heading-md">Kľúčové postavy</h2><ul class="article-list">${cs.figures.map(f => `<li><strong>${f[0]}</strong> — ${f[1]}</li>`).join('')}</ul></section>`;

    // Timeline
    html += `<section class="article-section fade-in-up"><h2 class="heading-md">Časová os udalostí</h2><div class="timeline">${cs.timeline.map(t => {
      const hlClass = t[2] ? ' highlight' : '';
      return `<div class="timeline-item${hlClass}"><div class="timeline-date">${t[0]}</div><p>${t[1]}</p></div>`;
    }).join('')}</div></section>`;

    // Financial
    if (cs.financial && cs.financial.length > 0) {
      html += `<section class="article-section fade-in-up"><h2 class="heading-md">Finančné zložky</h2><ul class="article-list">${cs.financial.map(f => `<li>${f}</li>`).join('')}</ul></section>`;
    }

    // Court decisions
    if (cs.courts && cs.courts.length > 0) {
      html += `<section class="article-section fade-in-up"><h2 class="heading-md">Súdne rozhodnutia</h2><ul class="article-list">${cs.courts.map(c => `<li><strong>${c[0]}:</strong> ${c[1]}</li>`).join('')}</ul></section>`;
    }

    // Videos (all cases with videoUrls)
    if (showVideos && vids.length > 0) {
      html += `<section class="article-section fade-in-up"><h2 class="heading-md">${caseData.slug === 'gorila' ? '🎬 Audionahrávky na YouTube' : '🎬 Videá a reportáže na YouTube'}</h2><p>${caseData.slug === 'gorila' ? 'Originálne nahrávky kauzy dostupné na YouTube:' : 'Videozáznamy, reportáže a diskusie ku kauze:'}</p><div class="video-grid">${vids.map(v => `<div class="video-card"><iframe width="100%" height="315" src="https://www.youtube.com/embed/${v[0]}" title="${v[1]}" frameborder="0" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe><h3>${v[1]}</h3><p class="text-small">${v[2]}</p><a href="https://www.youtube.com/watch?v=${v[0]}" target="_blank" rel="noopener">Original →</a></div>`).join('')}</div></section>`;
    }

    return html;
  }

  // ─── Render Homepage ─────────────────────────────────────
  function renderHomePage() {
    const app = document.getElementById('app');
    const featuredCases = CASES.slice(0, 4).map(c => 
      `<div class="case-preview-card" onclick="window.location.hash='#/kauzy/${c.slug}'">
        <span class="case-emoji">${c.emoji}</span>
        <h3>${c.title}</h3>
        <p>${c.desc.substring(0, 120)}…</p>
        <span class="case-period">${c.period} →</span>
      </div>`
    ).join('');
    
    app.innerHTML = `
      <div class="page hero">
        <h1 class="heading-xl fade-in-up">
          <span class="highlight-green">Veritas Libera</span><br/>
          Overené fakty. Bez filtru.
        </h1>
        <p class="hero-subtitle fade-in-up fade-in-up-delay-1">
          Verejný priestor pre overené fakty s pozitívnym obsahom.<br/>
          Každé tvrdenie má overiteľný zdroj.
        </p>
        <div class="cta-row justify-center fade-in-up fade-in-up-delay-2">
          <a href="#/kauzy" class="btn btn-primary">📚 Politické kauzy</a>
          <a href="#/about" class="btn btn-secondary">ℹ️ O projekte</a>
        </div>
        
        <section class="section-gap">
          <h2 class="heading-md" style="text-align:center;">Všetky kauzy</h2>
          <div class="features-grid">
            ${featuredCases}
          </div>
          <div style="text-align:center;margin-top:1.5rem;">
            <a href="#/kauzy" class="btn btn-secondary">Zobraziť všetky kauzy →</a>
          </div>
        </section>
      </div>
    `;
  }

  // ─── Render Kauzy Index ──────────────────────────────────
  function renderKauzyIndex() {
    const app = document.getElementById('app');
    
    const cards = CASES.map(c => `
      <div class="kauza-card" onclick="window.location.hash='#/kauzy/${c.slug}'">
        <span class="case-emoji-large">${c.emoji}</span>
        <h3>${c.title}</h3>
        <span class="case-period">${c.period}</span>
        <p>${c.desc}</p>
        <span class="kauza-read-more">Čítať článok →</span>
      </div>
    `).join('');

    app.innerHTML = `
      <div class="page">
        <div class="kauzy-hero">
          <h1 class="heading-xl fade-in-up">📜 Všetky kauzy</h1>
          <p class="hero-subtitle">Kompletný prehľad najvýznamnejších politických a korupčných kauz na Slovensku — od Nástenkového tendera po zrušenie ŠP.</p>
        </div>
        
        <div class="kauza-grid">${cards}</div>
        
        <div class="cta-row" style="margin-top:2rem;">
          <a href="#/" class="btn btn-secondary">← Domov</a>
        </div>
      </div>
    `;
  }

  // ─── Render Case Article ─────────────────────────────────
  function renderCaseArticle(hash) {
    const slug = hash.replace('#/kauzy/', '');
    const caseData = CASES.find(c => c.slug === slug);
    
    if (!caseData) {
      renderNotFound();
      return;
    }

    const app = document.getElementById('app');
    const showVideos = !!((caseData.videoUrls && caseData.videoUrls.length) || (caseData.sections && caseData.sections.videoUrls && caseData.sections.videoUrls.length));
    const articleBody = buildArticleHTML(caseData, showVideos);

    const otherCases = CASES.filter(c => c.slug !== slug).slice(0, 5);

    app.innerHTML = `
      <div class="page article-page">
        <article class="main-article">
          <header>
            <span class="text-overline">Verejný priestor pre overené fakty</span>
            <h1 class="heading-xl">${caseData.emoji} ${caseData.title}</h1>
            <p class="text-subtitle">Obdobie: <strong>${caseData.period}</strong> — Kompletný prehľad najväčšej politickej aféry — od počiatkov po dnešné súdne rozhodnutia.</p>
          </header>
          
          ${articleBody}

          <!-- Related Cases -->
          <section class="article-section fade-in-up">
            <h2 class="heading-md">📌 Ďalšie kauzy</h2>
            <div class="related-cases-grid">
              ${otherCases.map(c => `
                <div class="related-case-card" onclick="window.location.hash='#/kauzy/${c.slug}'">
                  <span class="case-emoji">${c.emoji}</span>
                  <h4>${c.title}</h4>
                  <p class="text-small">${c.desc.substring(0, 100)}…</p>
                </div>
              `).join('')}
            </div>
          </section>

          <!-- Footer -->
          <footer class="article-footer">
            <hr/>
            <div class="article-footer-content">
              <p class="text-large"><strong>Autor:</strong> Kurátorský tím Veritas Libera</p>
              <p class="text-small">Všetky informácie majú overiteľné zdroje. Posledná aktualizácia: december 2025.</p>
              <div class="cta-row" style="margin-top:1rem;">
                <a href="#/" class="btn btn-secondary">← Domov</a>
                <a href="#/kauzy" class="btn btn-secondary">Všetky kauzy →</a>
                <a href="#/about" class="btn btn-secondary">O projekte →</a>
              </div>
            </div>
          </footer>
        </article>
      </div>
    `;
  }

  // ─── 404 ─────────────────────────────────────────────────
  function renderNotFound() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <div class="page">
        <h1 class="heading-xl">Stránka nenájdená</h1>
        <p class="text-subtitle">Hľadaná kauza neexistuje alebo bola odstránená.</p>
        <a href="#/kauzy" class="btn btn-primary">Všetky kauzy</a>
      </div>
    `;
  }

  // ─── About Page ───────────────────────────────────────────
  function renderAboutPage() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
      <div class="page">
        <div class="about-hero">
          <h1 class="heading-xl">O projekte Veritas Libera</h1>
          <p class="hero-subtitle">Verejný priestor pre overené fakty s pozitívnym obsahom.</p>
        </div>
        
        <div class="about-section">
          <h2>Misia</h2>
          <p>Veritas Libera je projekt zameraný na šírenie overených faktov a pravdivých informácií. Zakladáme sa na dôkladnom výskume, citovaní zdrojov a rešpekte k faktským dátam.</p>
        </div>
        
        <div class="about-section">
          <h2>Ako to funguje</h2>
          <ul class="about-list">
            <li><strong>Kurátor vyberá:</strong> Fakty nie sú používateľsky generované. Kurátori starostlivo vyberajú overené informácie zo spoľahlivých zdrojov.</li>
            <li><strong>Overené zdroje:</strong> Každé tvrdenie má priamo odkaz na primárny zdroj.</li>
            <li><strong>Pozitívny content:</strong> Zameriavame sa na riešenia, úspechy a konstruktívny pokrok.</li>
          </ul>
        </div>
        
        <div class="about-section">
          <h2>Tím</h2>
          <p>Veritas Libera je nezávislý projekt, ktorého cieľom je poskytnúť verejnosti prístup k overeným informáciám.</p>
        </div>
        
        <div class="cta-row" style="margin-top:2rem;">
          <a href="#/" class="btn btn-primary">Domov</a>
          <a href="#/kauzy" class="btn btn-secondary">Všetky kauzy →</a>
        </div>
      </div>
    `;
  }

  // ─── Admin Login ──────────────────────────────────────────
  function renderAdminLogin() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
      <div class="admin-login">
        <h1 class="heading-lg">🔐 Správa obsahu</h1>
        <p class="text-subtitle">Prihlásenie do administračného panela</p>
        <form id="admin-form">
          <input type="password" id="admin-password" placeholder="Zadajte heslo..." required>
          <button type="submit" class="btn btn-primary" style="margin-top:1rem;width:100%;">Prihlásiť sa</button>
        </form>
        <a href="#/" class="text-small">← Späť domov</a>
      </div>
    `;
    
    document.getElementById('admin-form').addEventListener('submit', e => {
      e.preventDefault();
      const pw = document.getElementById('admin-password').value;
      if (pw === 'admin123') {
        window.location.hash = '#/login-success';
      } else {
        alert('Nesprávne heslo');
      }
    });
  }

  // ─── Admin Dashboard ──────────────────────────────────────
  function renderAdminDashboard() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
      <div class="page">
        <div class="admin-panel">
          <h1 class="heading-lg">📊 Administrácia</h1>
          <p class="text-subtitle">Správa faktov a obsahu</p>
          
          <div class="admin-stats">
            <div class="stat-card">
              <div class="stat-value">${CASES.length}</div>
              <div class="stat-label">Politických kauz</div>
            </div>
          </div>
          
          <div class="cta-row" style="margin-top:2rem;">
            <a href="#/" class="btn btn-secondary">← Domov</a>
            <a href="#/kauzy" class="btn btn-secondary">Všetky kauzy</a>
            <button class="btn btn-danger js-logout" id="logout-btn">Odhlásiť sa</button>
          </div>
        </div>
      </div>
    `;
    
    document.getElementById('logout-btn').addEventListener('click', () => {
      isAdmin = false;
      window.location.hash = '#/';
    });
  }

  // ─── Init ─────────────────────────────────────────────────
  function init() {
    window.addEventListener('hashchange', handleRoute);
    handleRoute();
  }

  // Start when DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
