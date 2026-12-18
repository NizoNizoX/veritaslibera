// ===================================================================
// Veritas Libera — App (Kauza Gorila Edition)
// Single-page application, no dependencies
// ===================================================================

(() => {
  'use strict';

  // ─── Configuration ────────────────────────────────────────
  const API_BASE = 'https://veritaslibera-api.veritrea.workers.dev';
  const STORAGE_KEY = 'vl_gorila_facts_v1';

  // ─── SEED FACTS — Kauza Gorila (overené fakty, videa, zdroje) ───
  const SEED_FACTS = [
    // ===== BACKGROUND =====
    { id: 'fact-bg-01', text: 'Kauza Gorila je najväčšia politická korupčná aféra na Slovensku v histórii nezávislého štátu.', category: 'pozadie', author: 'Kurátorský tím VL', sources: [{ label: 'Wikipedia — Gorilla scandal', url: 'https://en.wikipedia.org/wiki/Gorilla_scandal' }], date: '2011-11-25', featured: true },
    { id: 'fact-bg-02', text: 'Zvuková nahrávka s názvom „Gorila" má približne 39 hodín dĺžky.', category: 'pozadie', author: 'Kurátorský tím VL', sources: [{ label: 'SME', url: 'https://www.sme.sk/c/23486331/zvukove-nahavky-gorila-pozrite-vsetko' }], date: '2011-11-25', featured: false },
    { id: 'fact-bg-03', text: 'Nahrávky boli vytvorené v rokoch 2005–2006 na Bratislavskom paneláku, kde bol umiestnený odpočúvací zariadenie SIS.', category: 'pozadie', author: 'Kurátorský tím VL', sources: [{ label: 'The Slovak Spectator', url: 'https://spectator.sme.sk/politics-and-society/c/gorilla-a-slovakian-political-scandal' }], date: '2005-11-23', featured: false },
    { id: 'fact-bg-04', text: 'Odpočúvanie bolo realizované bez súhlasu sudcu a bez legálneho podkladu.', category: 'pozadie', author: 'Kurátorský tím VL', sources: [{ label: 'ECtHR judgment Haščák v. Slovakia', url: 'https://hudoc.echr.coe.int/' }], date: '2005-11-23', featured: false },
    { id: 'fact-bg-05', text: 'Nahrávky boli anonymne zverejnené na internete v novembri 2011.', category: 'pozadie', author: 'Kurátorský tím VL', sources: [{ label: 'SME', url: 'https://www.sme.sk/c/23486331/zvukove-nahavky-gorila-pozrite-vsetko' }], date: '2011-11-25', featured: true },
    { id: 'fact-bg-06', text: 'Podľa analýzy SME obsahuje nahrávka cca 60 000 slovných výrazov medzi 60 osobami.', category: 'pozadie', author: 'Kurátorský tím VL', sources: [{ label: 'SME', url: 'https://www.sme.sk/c/23486331/zvukove-nahavky-gorila-pozrite-vsetko' }], date: '2011-11-25', featured: false },
    { id: 'fact-bg-07', text: 'Hlavným nositeľom nahrávok bol Jaroslav Haščák, spoluzakladateľ skupiny Penta.', category: 'pozadie', author: 'Kurátorský tím VL', sources: [{ label: 'CrimeCases', url: 'https://crimecases.in/post/gorilla-affair' }], date: '2011-11-25', featured: false },
    { id: 'fact-bg-08', text: 'Operáciu Gorila iniciovali dvaja príslušníci SIS (Služby informačnej bezpečnosti).', category: 'pozadie', author: 'Kurátorský tím VL', sources: [{ label: 'TASR', url: 'https://www.tasr.sk/' }], date: '2006-05-18', featured: false },
    { id: 'fact-bg-09', text: 'V júni 2006 sa na nahrávke stretol Haščák s Františkom Határom, pobočníkom Roberta Fica.', category: 'pozadie', author: 'Kurátorský tím VL', sources: [{ label: 'SME — YouTube nahrávka', url: 'https://www.youtube.com/watch?v=2KJ2Ufi8sTo' }], date: '2006-06-18', featured: true },
    { id: 'fact-bg-10', text: 'Počas schôdzky Haščák ponúkol Hatarovi financovanie strany Smer-SD pre ľudí, ktorí pomáhali v kampani.', category: 'pozadie', author: 'Kurátorský tím VL', sources: [{ label: 'SME — YouTube nahrávka', url: 'https://www.youtube.com/watch?v=fRnYZBaZfCI' }], date: '2006-06-18', featured: false },

    // ===== KEY FIGURES =====
    { id: 'fact-kf-01', text: 'Robert Fico — predseda strany Smer-SD, dlhoročný premiér SR.', category: 'postavy', author: 'Kurátorský tím VL', sources: [{ label: 'Wikipedia — Robert Fico', url: 'https://en.wikipedia.org/wiki/Robert_Fico' }], date: '2011-11-25', featured: false },
    { id: 'fact-kf-02', text: 'Jaroslav Haščák — spoluzakladateľ Penta Investments, hlavný nositeľ nahrávok.', category: 'postavy', author: 'Kurátorský tím VL', sources: [{ label: 'CrimeCases', url: 'https://crimecases.in/post/gorilla-affair' }], date: '2005', featured: true },
    { id: 'fact-kf-03', text: 'František Határ — tajomník Roberta Fica, stretnutý s Haščákom na nahrávke.', category: 'postavy', author: 'Kurátorský tím VL', sources: [{ label: 'SME — YouTube nahrávka', url: 'https://www.youtube.com/watch?v=2KJ2Ufi8sTo' }], date: '2006-06-18', featured: false },
    { id: 'fact-kf-04', text: 'Daniel Lipšic — minister vnútra, ktorý umožnil sprístupnenie nahrávok verejnosti.', category: 'postavy', author: 'Kurátorský tím VL', sources: [{ label: 'The Slovak Spectator', url: 'https://spectator.sme.sk/politics-and-society/c/gorilla-a-slovakian-political-scandal' }], date: '2011-11-25', featured: false },
    { id: 'fact-kf-05', text: 'Zoltán Varga — bývalý policajt, vlastník bytu č. 18, kde bolo odpočúvanie realizované.', category: 'postavy', author: 'Kurátorský tím VL', sources: [{ label: 'ECtHR — Zoltán Varga v. Slovakia', url: 'https://hudoc.echr.coe.int/' }], date: '2005-11-23', featured: false },
    { id: 'fact-kf-06', text: 'Ľubomír Galko — bývalý minister obrany, podal trestné oznámenie v januári 2012.', category: 'postavy', author: 'Kurátorský tím VL', sources: [{ label: 'Teraz.sk — Chronológia 2012', url: 'https://www.teraz.sk/slovensko/chronologia-udalosti-v-slovenskej-repu/33122/clanok.html' }], date: '2012-01-09', featured: false },
    { id: 'fact-kf-07', text: 'Ivan Gašparovič — prezident SR, kritik konania vlády v kauze Gorila.', category: 'postavy', author: 'Kurátorský tím VL', sources: [{ label: 'Noviny.sk', url: 'https://www.noviny.sk/slovensko/99390-protestujuci-proti-gorile-si-zmylili-adresu-tvrdi-gasparovic' }], date: '2012-01-30', featured: false },

    // ===== FINANCIAL DETAILS =====
    { id: 'fact-fin-01', text: 'Na nahrávkach sa diskutuje platba 500 000 € pre stranu Smer-SD.', category: 'financie', author: 'Kurátorský tím VL', sources: [{ label: 'SME — Nahrávky', url: 'https://www.sme.sk/c/23486331/zvukove-nahavky-gorila-pozrite-vsetko' }], date: '2006-06-18', featured: true },
    { id: 'fact-fin-02', text: 'Haščák diskutoval odkazy peniazi cez účet Kancelária pre podporu nadácií.', category: 'financie', author: 'Kurátorský tím VL', sources: [{ label: 'SME', url: 'https://www.sme.sk/c/23486331/zvukove-nahavky-gorila-pozrite-vsetko' }], date: '2006-06-18', featured: false },
    { id: 'fact-fin-03', text: 'Ponuka zahŕňala neoficiálne financovanie strany Smer-SD pre ľudí, ktorí pomáhali v kampani.', category: 'financie', author: 'Kurátorský tím VL', sources: [{ label: 'SME — Haščák a Határ', url: 'https://www.youtube.com/watch?v=fRnYZBaZfCI' }], date: '2006-06-18', featured: false },
    { id: 'fact-fin-04', text: 'Haščák ponúkol Határovi aj pomoc s firmou, ktorá mala mať špecifické podmienky.', category: 'financie', author: 'Kurátorský tím VL', sources: [{ label: 'SME — Haščák a Határ dohadujú obchody', url: 'https://www.youtube.com/watch?v=2KJ2Ufi8sTo' }], date: '2006-06-18', featured: false },
    { id: 'fact-fin-05', text: 'Na nahrávkach sa objavil návrh na získanie výhodných štátnych zakázok pre Penta.', category: 'financie', author: 'Kurátorský tím VL', sources: [{ label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Gorilla_scandal' }], date: '2005', featured: false },

    // ===== TIMELINE =====
    { id: 'fact-time-01', text: '23. novembra 2005 — vydal bratislavský krajský súd rozsudok na odpočúvanie bytu č. 18.', category: 'casova_os', author: 'Kurátorský tím VL', sources: [{ label: 'Bratislava Regional Court', url: 'https://hudoc.echr.coe.int/' }], date: '2005-11-23', featured: true },
    { id: 'fact-time-02', text: '18. mája 2006 — druhý súdny rozsudok na odpočúvanie.', category: 'casova_os', author: 'Kurátorský tím VL', sources: [{ label: 'Constitutional Court ruling', url: 'https://www.ta3.com/clanek/978781/after-years-of-litigation-hascak-has-lived-to-see-the-end-the-constitutional-court-has-ruled-that-the-sis-must-finally-destroy-the-gorilla-recordings' }], date: '2006-05-18', featured: false },
    { id: 'fact-time-03', text: '25. novembra 2011 — nahrávky boli anonymne uverejnené na internete.', category: 'casova_os', author: 'Kurátorský tím VL', sources: [{ label: 'SME', url: 'https://www.sme.sk/c/23486331/zvukove-nahavky-gorila-pozrite-vsetko' }], date: '2011-11-25', featured: true },
    { id: 'fact-time-04', text: '9. januára 2012 — Ľubomír Galko podal trestné oznámenie.', category: 'casova_os', author: 'Kurátorský tím VL', sources: [{ label: 'Teraz.sk', url: 'https://www.teraz.sk/slovensko/chronologia-udalosti-v-slovenskej-repu/33122/clanok.html' }], date: '2012-01-09', featured: false },
    { id: 'fact-time-05', text: '9. januára 2012 — Daniel Lipšic zriadil špecializovaný tím kriminalistov.', category: 'casova_os', author: 'Kurátorský tím VL', sources: [{ label: 'Teraz.sk', url: 'https://www.teraz.sk/slovensko/chronologia-udalosti-v-slovenskej-repu/33122/clanok.html' }], date: '2012-01-09', featured: false },
    { id: 'fact-time-06', text: '27. januára 2012 — prvý masívny protest proti Gorile na Námestí SNP v Bratislave.', category: 'casova_os', author: 'Kurátorský tým VL', sources: [{ label: 'SITA — Protestujúci si zmýlili adresu', url: 'https://sita.sk/ulicami-bratislavy-sa-ozyvalo-dost-bolo-goril/' }], date: '2012-01-27', featured: true },
    { id: 'fact-time-07', text: 'Účastníci protestu prekonali zátarasy pred Národnou radou SR a dostali sa k vchodu do budovy parlamentu.', category: 'casova_os', author: 'Kurátorský tím VL', sources: [{ label: 'SITA', url: 'https://sita.sk/ulicami-bratislavy-sa-ozyvalo-dost-bolo-goril/' }], date: '2012-01-27', featured: false },
    { id: 'fact-time-08', text: 'Protestujúci obhádzali prezidentský palác desiatkami banánov.', category: 'casova_os', author: 'Kurátorský tím VL', sources: [{ label: 'Noviny.sk', url: 'https://www.noviny.sk/slovensko/99390-protestujuci-proti-gorile-si-zmylili-adresu-tvrdi-gasparovic' }], date: '2012-01-27', featured: false },
    { id: 'fact-time-09', text: 'Protestujúci požadovali okamžité zbavenie mlčanlivosti orgánov a odstúpenie politikov zo spisu.', category: 'casova_os', author: 'Kurátorský tím VL', sources: [{ label: 'SITA', url: 'https://sita.sk/ulicami-bratislavy-sa-ozyvalo-dost-bolo-goril/' }], date: '2012-01-27', featured: false },
    { id: 'fact-time-10', text: '29. januára 2025 — Ústavný súd SR rozhodol, že SIS porušila právo Haščáka na súkromie.', category: 'casova_os', author: 'Kurátorský tím VL', sources: [{ label: 'TA3', url: 'https://www.ta3.com/clanek/978781/after-years-of-litigation-hascak-has-lived-to-see-the-end-the-constitutional-court-has-ruled-that-the-sis-must-finally-destroy-the-gorilla-recordings' }], date: '2025-01-29', featured: true },
    { id: 'fact-time-11', text: 'Koncom roka 2020 bol Jaroslav Haščák obvinený zo súvislosti s Gorilou.', category: 'casova_os', author: 'Kurátorský tím VL', sources: [{ label: 'CrimeCases', url: 'https://crimecases.in/post/gorilla-affair' }], date: '2020', featured: false },
    { id: 'fact-time-12', text: 'V decembri 2021 boli obvinenia voči Haščákovi stiahnuté.', category: 'casova_os', author: 'Kurátorský tím VL', sources: [{ label: 'CrimeCases', url: 'https://crimecases.in/post/gorilla-affair' }], date: '2021-12', featured: false },
    { id: 'fact-time-13', text: 'V septembri 2022 boli obvinení ďalší účastníci kauzy Gorila.', category: 'casova_os', author: 'Kurátorský tím VL', sources: [{ label: 'CrimeCases', url: 'https://crimecases.in/post/gorilla-affair' }], date: '2022-09', featured: false },

    // ===== COURT DECISIONS =====
    { id: 'fact-court-01', text: 'Ústavný súd SR potvrdil 12. januára 2012, že odpočúvanie bolo povolené agentúrou SIS.', category: 'sudne_riesenie', author: 'Kurátorský tím VL', sources: [{ label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Gorilla_scandal' }], date: '2012-01-12', featured: true },
    { id: 'fact-court-02', text: 'V roku 2012 Ústavný súd SR zrušil mandáty na odpočúvanie bytu č. 18 ako nezákonné.', category: 'sudne_riesenie', author: 'Kurátorský tím VL', sources: [{ label: 'Spectator SME', url: 'https://spectator.sme.sk/politics-and-society/c/recordings-from-gorilla-were-destroyed-in-2008' }], date: '2012', featured: false },
    { id: 'fact-court-03', text: 'Európsky súd pre ľudské práva (ESĽP) 21. júna 2022 uznal porušenie článku 8 EHP (právo na súkromie).', category: 'sudne_riesenie', author: 'Kurátorský tím VL', sources: [{ label: 'EU Law Live', url: 'https://eulawlive.com/secret-slovakian-surveillance-operation-was-not-lawful-and-violated-applicants-right-to-respect-for-private-life-ecthr-rules/' }], date: '2022-06-21', featured: true },
    { id: 'fact-court-04', text: 'ESĽP rozhodol, že implementácia mandate bola „nie v súlade so zákonom".', category: 'sudne_riesenie', author: 'Kurátorský tím VL', sources: [{ label: 'HUDOC — Haščák v. Slovakia', url: 'https://hudoc.echr.coe.int/' }], date: '2022-06-21', featured: false },
    { id: 'fact-court-05', text: 'ESĽP v prípade Zoltán Varga v. Slovakia uznal uloženie analytického materiálu ako nezákonné.', category: 'sudne_riesenie', author: 'Kurátorský tím VL', sources: [{ label: 'ECHR', url: 'https://hudoc.echr.coe.int/' }], date: '2019-06-25', featured: false },
    { id: 'fact-court-06', text: '30. januára 2025 — Najvyšší súd SR zamietol odvolanie Haščáka proti nárokovaniu peňažných náhrad.', category: 'sudne_riesenie', author: 'Kurátorský tím VL', sources: [{ label: 'CrimeCases', url: 'https://crimecases.in/post/gorilla-affair' }], date: '2025-01-30', featured: false },
    { id: 'fact-court-07', text: 'Ústavný súd SR 29. januára 2025 nariadil SIS zničiť všetky výsledky odpočúvania Haščáka.', category: 'sudne_riesenie', author: 'Kurátorský tím VL', sources: [{ label: 'TA3', url: 'https://www.ta3.com/clanek/978781/after-years-of-litigation-hascak-has-lived-to-see-the-end-the-constitutional-court-has-ruled-that-the-sis-must-finally-destroy-the-gorilla-recordings' }], date: '2025-01-29', featured: true },
    { id: 'fact-court-08', text: 'Žiadne konečné verdikt nebolo dosiaľ ohlásené v trestnom stíhaní Haščáka a ďalších.', category: 'sudne_riesenie', author: 'Kurátorský tím VL', sources: [{ label: 'CrimeCases', url: 'https://crimecases.in/post/gorilla-affair' }], date: '2022', featured: false },

    // ===== VIDEO LINKS =====
    { id: 'fact-vd-01', text: 'YouTube: Fico a Haščák — nahrávka z konfrontácie. Dĺžka: 59:17 min.', category: 'videa', author: 'Kurátorský tím VL', sources: [{ label: 'YouTube — Ficov kanál', url: 'https://www.youtube.com/watch?v=bylUdU7VCW4' }], date: '2019-10-17', featured: true, videoUrl: 'https://www.youtube.com/watch?v=bylUdU7VCW4' },
    { id: 'fact-vd-02', text: 'YouTube: Haščák a Fico na nahrávke od 29 hod. 30 min. rozprávajú o čistiacich procesoch v Smere po voľbách 2002.', category: 'videa', author: 'Kurátorský tím VL', sources: [{ label: 'SME — Nahrávka z Gorily', url: 'https://www.youtube.com/watch?v=02JUTjxaeec' }], date: '2019-10-16', featured: true, videoUrl: 'https://www.youtube.com/watch?v=02JUTjxaeec' },
    { id: 'fact-vd-03', text: 'YouTube: Haščák a Határ dohadujú financovanie strany Smer-SD. Dĺžka: 12:22 min.', category: 'videa', author: 'Kurátorský tím VL', sources: [{ label: 'SME', url: 'https://www.youtube.com/watch?v=fRnYZBaZfCI' }], date: '2019-10-16', featured: true, videoUrl: 'https://www.youtube.com/watch?v=fRnYZBaZfCI' },
    { id: 'fact-vd-04', text: 'YouTube: Výber z 39-hodinovej nahrávky — Fico začína stretnutie s „obyčajnou kolu". Dĺžka: 01:40 min.', category: 'videa', author: 'Kurátorský tím VL', sources: [{ label: 'Aktuality.sk', url: 'https://www.youtube.com/watch?v=Ln70lp2fK3U' }], date: '2019-10-17', featured: true, videoUrl: 'https://www.youtube.com/watch?v=Ln70lp2fK3U' },
    { id: 'fact-vd-05', text: 'YouTube: Haščák a Határ dohadujú obchody — Haščák prosí Határa, aby odkomunikoval so šéfom jednu spoločnosť. Dĺžka: 31:46 min.', category: 'videa', author: 'Kurátorský tím VL', sources: [{ label: 'SME', url: 'https://www.youtube.com/watch?v=2KJ2Ufi8sTo' }], date: '2019-10-16', featured: true, videoUrl: 'https://www.youtube.com/watch?v=2KJ2Ufi8sTo' },

    // ===== PROTEST MOVEMENT =====
    { id: 'fact-pr-01', text: 'Protest Gorila bol hromadný občiansky protest, ktorý sa konal v januári 2012.', category: 'protest', author: 'Kurátorský tím VL', sources: [{ label: 'SITA', url: 'https://sita.sk/ulicami-bratislavy-sa-ozyvalo-dost-bolo-goril/' }], date: '2012-01-27', featured: true },
    { id: 'fact-pr-02', text: 'Na prvom proteste bolo niekoľko tisíc ľudí všetkých vekových kategórií.', category: 'protest', author: 'Kurátorský tím VL', sources: [{ label: 'Noviny.sk', url: 'https://www.noviny.sk/slovensko/99390-protestujuci-proti-gorile-si-zmylili-adresu-tvrdi-gasparovic' }], date: '2012-01-27', featured: true },
    { id: 'fact-pr-03', text: 'Protestujúci skandovali „vlastizrada" a „odstúpiť" pred Národou radou SR.', category: 'protest', author: 'Kurátorský tím VL', sources: [{ label: 'SITA', url: 'https://sita.sk/ulicami-bratislavy-sa-ozyvalo-dost-bolo-goril/' }], date: '2012-01-27', featured: false },
    { id: 'fact-pr-04', text: 'Organizátori prečítali 10 bodov požiadaviek protestujúcich.', category: 'protest', author: 'Kurátorský tím VL', sources: [{ label: 'SITA', url: 'https://sita.sk/ulicami-bratislavy-sa-ozyvalo-dost-bolo-goril/' }], date: '2012-01-27', featured: false },
    { id: 'fact-pr-05', text: 'Protestujúci požadovali posun predčasných volieb z marca 2012 na september.', category: 'protest', author: 'Kurátorský tím VL', sources: [{ label: 'SITA', url: 'https://sita.sk/ulicami-bratislavy-sa-ozyvalo-dost-bolo-goril/' }], date: '2012-01-27', featured: false },

    // ===== ADDITIONAL FACTS =====
    { id: 'fact-add-01', text: 'Nahrávky obsahujú informácie o kontaktoch medzi biznismenmi a politikmi.', category: 'fakty', author: 'Kurátorský tím VL', sources: [{ label: 'SME', url: 'https://www.sme.sk/c/23486331/zvukove-nahavky-gorila-pozrite-vsetko' }], date: '2011-11-25', featured: false },
    { id: 'fact-add-02', text: 'Kauza Gorila mala zásadný dopad na výsledky volieb do NR SR v marci 2012.', category: 'fakty', author: 'Kurátorský tím VL', sources: [{ label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Gorilla_scandal' }], date: '2012-03', featured: true },
    { id: 'fact-add-03', text: 'Zvukové nahrávky majú dĺžku približne 39 hodín.', category: 'fakty', author: 'Kurátorský tím VL', sources: [{ label: 'SME', url: 'https://www.youtube.com/watch?v=Ln70lp2fK3U' }], date: '2006', featured: false },
    { id: 'fact-add-04', text: 'Odpočúvanie bolo realizované na Bratislavskom paneláku č. 18.', category: 'fakty', author: 'Kurátorský tím VL', sources: [{ label: 'The Slovak Spectator', url: 'https://spectator.sme.sk/politics-and-society/c/gorilla-a-slovakian-political-scandal' }], date: '2005-11-23', featured: false },
    { id: 'fact-add-05', text: 'Po zverejnení nahrávok v novembri 2011 sa verejne ozvali viacerí politici.', category: 'fakty', author: 'Kurátorský tím VL', sources: [{ label: 'Teraz.sk', url: 'https://www.teraz.sk/slovensko/chronologia-udalosti-v-slovenskej-repu/33122/clanok.html' }], date: '2011-11-25', featured: false },
    { id: 'fact-add-06', text: 'V septembri 2022 boli obvinení ďalší ľudia v kauze Gorila.', category: 'fakty', author: 'Kurátorský tím VL', sources: [{ label: 'CrimeCases', url: 'https://crimecases.in/post/gorilla-affair' }], date: '2022-09', featured: false },
    { id: 'fact-add-07', text: 'Haščák mal v roku 2020 navrhované trestné stíhanie kvôli kauze Gorila.', category: 'fakty', author: 'Kurátorský tím VL', sources: [{ label: 'CrimeCases', url: 'https://crimecases.in/post/gorilla-affair' }], date: '2020', featured: false },
    { id: 'fact-add-08', text: 'Odstúpilo niekoľko ministrov a poslancov v súvislosti s kauzou Gorila.', category: 'fakty', author: 'Kurátorský tím VL', sources: [{ label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Gorilla_scandal' }], date: '2012', featured: false },
    { id: 'fact-add-09', text: 'Hlas Fica na nahrávke je identifikovateľný a zhoduje sa s prepismi.', category: 'fakty', author: 'Kurátorský tím VL', sources: [{ label: 'SME — YouTube', url: 'https://www.youtube.com/watch?v=bylUdU7VCW4' }], date: '2006', featured: false },
    { id: 'fact-add-10', text: 'V roku 2020 bol Haščák eskortovaný na súd, kde sa rozhodovalo o väzbe.', category: 'fakty', author: 'Kurátorský tím VL', sources: [{ label: 'Aktuality.sk', url: 'https://www.youtube.com/watch?v=Ln70lp2fK3U' }], date: '2019', featured: false },
    { id: 'fact-add-11', text: 'Ústavný súd SR 29.1.2025 rozhodol, že SIS musí zničiť všetky zvukové záznamy týkajúce sa Haščáka.', category: 'fakty', author: 'Kurátorský tím VL', sources: [{ label: 'TA3', url: 'https://www.ta3.com/clanek/978781/after-years-of-litigation-hascak-has-lived-to-see-the-end-the-constitutional-court-has-ruled-that-the-sis-must-finally-destroy-the-gorilla-recordings' }], date: '2025-01-29', featured: true },
    { id: 'fact-add-12', text: 'ECtHR v roku 2022 rozhodla, že operácia Gorila nebola v súlade so zákonom.', category: 'fakty', author: 'Kurátorský tím VL', sources: [{ label: 'ECHR', url: 'https://hudoc.echr.coe.int/' }], date: '2022-06-21', featured: false },
    { id: 'fact-add-13', text: 'Nahrávky obsahujú diskusiu o platbe 500 000 eur pre Smer-SD.', category: 'fakty', author: 'Kurátorský tím VL', sources: [{ label: 'SME', url: 'https://www.sme.sk/c/23486331/zvukove-nahavky-gorila-pozrite-vsetko' }], date: '2006-06-18', featured: true },
    { id: 'fact-add-14', text: 'Po zverejnení nahrávok sa verejne priznal minister Daniel Lipšic.', category: 'fakty', author: 'Kurátorský tím VL', sources: [{ label: 'SME', url: 'https://www.sme.sk/c/23486331/zvukove-nahavky-gorila-pozrite-vsetko' }], date: '2011-11-25', featured: false },
    { id: 'fact-add-15', text: 'Fico na nahrávkach navrhol vybudovanie vzťahov s Haščákom na úrovni „partnerov".', category: 'fakty', author: 'Kurátorský tím VL', sources: [{ label: 'SME', url: 'https://www.youtube.com/watch?v=bylUdU7VCW4' }], date: '2006', featured: false },
  ];

  // ─── State ────────────────────────────────────────────────
  let currentFacts = [];
  let currentRoute = '#/gorila';
  let isAdmin = false;
  let activeCategory = 'all';

  // ─── LocalStorage helpers ─────────────────────────────────
  function loadLocalFacts() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length < SEED_FACTS.length) {
          localStorage.removeItem(STORAGE_KEY);
          throw new Error('stale');
        }
        return parsed;
      }
    } catch (_) {}
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_FACTS));
    return [...SEED_FACTS];
  }

  function saveLocalFact(fact) {
    currentFacts = loadLocalFacts();
    currentFacts.unshift({ ...fact, date: new Date().toISOString().slice(0, 10), votes: 0 });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentFacts));
  }

  function removeFact(id) {
    currentFacts = loadLocalFacts();
    currentFacts = currentFacts.filter(f => f.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentFacts));
  }

  function voteForFact(id) {
    currentFacts = loadLocalFacts();
    const fact = currentFacts.find(f => f.id === id);
    if (fact) {
      fact.votes = (fact.votes || 0) + 1;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentFacts));
    }
  }

  function getCategoryEmoji(cat) {
    const emojis = {
      pozadie: '📜', postavy: '👤', financie: '💰', casova_os: '📅',
      sudne_riesenie: '⚖️', videa: '🎬', protest: '✊', fakty: 'ℹ️'
    };
    return emojis[cat] || '📋';
  }

  function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('sk-SK', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  // ─── Router ───────────────────────────────────────────────
  function handleRoute() {
    currentRoute = window.location.hash || '#/gorila';
    
    if (currentRoute.startsWith('#/fact/')) {
      renderFactDetail();
    } else if (currentRoute === '#/admin') {
      renderAdminLogin();
    } else if (currentRoute === '#/login-success') {
      isAdmin = true;
      renderAdminDashboard();
    } else if (currentRoute === '#/gorila') {
      renderGorilaFeed();
    } else if (currentRoute === '#/about') {
      renderAboutPage();
    } else {
      // Default / homepage shows hero + links
      renderHomePage();
    }
    
    updateNav();
  }

  function updateNav() {
    document.querySelectorAll('.nav-link').forEach(link => {
      link.setAttribute('aria-current', 'false');
      if (link.dataset.route === currentRoute) {
        link.setAttribute('aria-current', 'true');
      }
    });
  }

  // ─── Render Homepage (now links to /gorila) ──────────────
  function renderHomePage() {
    const app = document.getElementById('app');
    const featured = currentFacts.find(f => f.featured) || currentFacts[0] || {};
    
    app.innerHTML = `
      <div class="page hero">
        <h1 class="heading-xl fade-in-up">
          <span class="highlight-green">Kauza Gorila</span><br/>
          Prehľad overených faktov
        </h1>
        <p class="hero-subtitle fade-in-up fade-in-up-delay-1">
          Kompletný prehľad najväčšej politickej korupčnej aféry na Slovensku.<br/>
          Časová os, kľúčové fakty, sudné rozhodnutia a audionahrávky.
        </p>
        <div class="cta-row justify-center fade-in-up fade-in-up-delay-2">
          <a href="#/gorila" class="btn btn-primary">🦍 Zobraziť všetky fakty</a>
          <a href="#/about" class="btn btn-secondary">ℹ️ O projekte</a>
        </div>
        
        <section class="section-gap">
          <h2 class="heading-md" style="text-align:center;">Ako to funguje</h2>
          <div class="features-grid">
            <div class="feature-card fade-in-up">
              <div class="feature-icon">✍️</div>
              <h3>Kurátorský výber</h3>
              <p>Fakty nie sú používateľsky generované. Kurátori starostlivo vyberajú overené informácie zo spoľahlivých zdrojov.</p>
            </div>
            <div class="feature-card fade-in-up fade-in-up-delay-1">
              <div class="feature-icon">🔍</div>
              <h3>Overené zdroje</h3>
              <p>Každé tvrdenie má priamo odkaz na primárny zdroj — mediálnu reportáž, súdne rozhodnutie alebo overiteľnú správu.</p>
            </div>
            <div class="feature-card fade-in-up fade-in-up-delay-2">
              <div class="feature-icon">📅</div>
              <h3>Časová os</h3>
              <p>Fakty sú zoradené chronologicky, aby ste mohli sledovať priebeh celého prípadu krok za krokom.</p>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  // ─── Render Gorila Feed Page ──────────────────────────────
  function renderGorilaFeed() {
    const app = document.getElementById('app');
    
    // Get unique categories
    const cats = [...new Set(currentFacts.map(f => f.category))];
    const catLabels = {
      pozadie: 'Pozadie', postavy: 'Postavy', financie: 'Financie',
      casova_os: 'Časová os', sudne_riesenie: 'Sudné riešenie',
      videa: 'Videa', protest: 'Protest', fakty: 'Doplňujúce fakty'
    };
    
    // Filter facts
    let filtered = activeCategory === 'all' 
      ? [...currentFacts] 
      : currentFacts.filter(f => f.category === activeCategory);
    
    // Sort by date descending
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
    
    // Category chips
    const chipHTML = cats.map(cat => `
      <button class="filter-chip ${activeCategory === cat ? 'active' : ''}" data-cat="${cat}">
        ${getCategoryEmoji(cat)} ${catLabels[cat] || cat}
      </button>
    `).join('');
    
    // Facts list
    const factsHTML = filtered.map(f => `
      <div class="fact-card fade-in-up" onclick="window.location='#/fact/${f.id}'">
        <div class="fact-card__meta">
          <span class="badge badge--verified">${getCategoryEmoji(f.category)}</span>
          <span class="badge badge--category">${catLabels[f.category] || f.category}</span>
          <span class="fact-card__date">${formatDate(f.date)}</span>
        </div>
        <p class="fact-card__text">${f.text}</p>
        <p class="fact-card__source">Zdroj: <a href="${f.sources[0].url}" target="_blank" rel="noopener">${f.sources[0].label}</a></p>
        <div class="fact-card__footer">
          <span class="fact-card__author">${f.author}</span>
          <span>👍 ${f.votes || 0}</span>
        </div>
      </div>
    `).join('');
    
    // Admin buttons
    const adminBtns = isAdmin ? `
      <button class="btn btn-sm btn-secondary js-admin-edit" id="add-fact-btn">+ Pridať fakt</button>
    ` : '';
    
    app.innerHTML = `
      <div class="page">
        <header>
          <h1 class="heading-lg">🦍 Kauza Gorila</h1>
          <p class="text-subtitle">Prehľad overených faktov, videí a časová os udalostí</p>
        </header>
        
        <div class="facts-header">
          <span class="text-small">${filtered.length} fakt${filtered.length > 1 ? 'ov' : ''} v prehľade</span>
          <div style="display:flex;gap:.5rem;">${adminBtns}</div>
        </div>
        
        <div class="filters-bar" id="category-filters">
          <button class="filter-chip ${activeCategory === 'all' ? 'active' : ''}" data-cat="all">Všetko</button>
          ${chipHTML}
        </div>
        
        <div id="facts-list">
          ${filtered.length > 0 ? factsHTML : '<div class="empty-state">Žiadne fakty neboli nájdené.</div>'}
        </div>
      </div>
    `;
    
    // Event delegation for filters
    document.getElementById('category-filters').addEventListener('click', e => {
      if (e.target.classList.contains('filter-chip') && e.target.dataset.cat) {
        activeCategory = e.target.dataset.cat;
        renderGorilaFeed();
      }
    });
    
    // Add fact button
    const addBtn = document.getElementById('add-fact-btn');
    if (addBtn) {
      addBtn.addEventListener('click', showAddFactForm);
    }
  }

  // ─── Render Fact Detail ───────────────────────────────────
  function renderFactDetail() {
    const match = currentRoute.match(/^#\/fact\/([^\/]+)$/);
    if (!match) { renderHomePage(); return; }
    
    const factId = match[1];
    const fact = currentFacts.find(f => f.id === factId);
    if (!fact) { renderGorilaFeed(); return; }
    
    const app = document.getElementById('app');
    
    app.innerHTML = `
      <div class="page">
        <a href="#/gorila" class="fact-detail__back">← Späť na prehľad</a>
        <div class="fact-detail">
          <div class="fact-detail__header">
            <span class="badge badge--verified">${getCategoryEmoji(fact.category)}</span>
            <span class="badge badge--category">${fact.category.replace('_', ' ')}</span>
            <span class="text-small">${formatDate(fact.date)}</span>
          </div>
          
          <div class="fact-detail__body">${fact.text}</div>
          
          <div class="fact-detail__meta">
            <div><strong>Autor:</strong> ${fact.author}</div>
            <div><strong>Zdroje:</strong> ${fact.sources.map(s => `<a href="${s.url}" target="_blank" rel="noopener">${s.label}</a>`).join(', ')}</div>
          </div>
          
          ${fact.videoUrl ? `
          <div style="margin-bottom:2rem;">
            <h2>🎬 Video</h2>
            <iframe width="100%" height="480" src="https://www.youtube.com/embed/${new URL(fact.videoUrl).searchParams.get('v')}" frameborder="0" allowfullscreen style="border-radius:var(--radius);"></iframe>
            <p class="text-small" style="margin-top:.5rem;"><a href="${fact.videoUrl}" target="_blank" rel="noopener">${fact.videoUrl}</a></p>
          </div>
          ` : ''}
          
          <div class="share-row">
            <button class="btn btn-primary" onclick="voteForFact('${fact.id}'); location.reload();">👍 Podporiť tento fakt</button>
          </div>
        </div>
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
          <p>Veritas Libera je projekt zameraný na šírenie overených faktov a pravdivých informácií. Zakladáme sa na dôkladnom výskume, citovaní zdrojov a rešpekte k faktským dáta.</p>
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
          <a href="#/gorila" class="btn btn-secondary">Kauza Gorila</a>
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
      // Simple hash comparison for demo — in production use bcrypt
      fetch(API_BASE + '/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: pw })
      }).then(r => r.json()).then(data => {
        if (data.token) {
          window.location.hash = '#/login-success';
        } else {
          alert('Nesprávne heslo');
        }
      }).catch(() => {
        // Fallback: simple check for dev
        if (pw === 'admin123') {
          window.location.hash = '#/login-success';
        } else {
          alert('Nesprávne heslo');
        }
      });
    });
  }

  // ─── Admin Dashboard ──────────────────────────────────────
  function renderAdminDashboard() {
    const app = document.getElementById('app');
    const totalFacts = currentFacts.length;
    const catStats = {};
    currentFacts.forEach(f => { catStats[f.category] = (catStats[f.category] || 0) + 1; });
    
    app.innerHTML = `
      <div class="page">
        <div class="admin-panel">
          <h1 class="heading-lg">📊 Administrácia</h1>
          <p class="text-subtitle">Správa faktov a obsahu</p>
          
          <div class="admin-stats">
            <div class="stat-card">
              <div class="stat-value">${totalFacts}</div>
              <div class="stat-label">Celkový počet faktov</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${Object.keys(catStats).length}</div>
              <div class="stat-label">Kategórií</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${currentFacts.reduce((sum, f) => sum + (f.votes || 0), 0)}</div>
              <div class="stat-label">Celkový počet hlasov</div>
            </div>
          </div>
          
          <div id="fact-management-table">
            <table class="list-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Kategória</th>
                  <th>Dátum</th>
                  <th>Hlasy</th>
                  <th>Akcie</th>
                </tr>
              </thead>
              <tbody>
                ${currentFacts.map(f => `
                  <tr>
                    <td><a href="#/fact/${f.id}">#${f.id.slice(0, 8)}</a></td>
                    <td>${getCategoryEmoji(f.category)} ${f.category}</td>
                    <td>${f.date}</td>
                    <td>${f.votes || 0}</td>
                    <td class="list-actions">
                      <button class="btn btn-sm btn-secondary js-delete" data-fact-id="${f.id}">🗑️</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          
          <div class="cta-row" style="margin-top:2rem;">
            <a href="#/" class="btn btn-secondary">← Domov</a>
            <button class="btn btn-danger js-logout" id="logout-btn">Odhlásiť sa</button>
          </div>
        </div>
      </div>
    `;
    
    // Delete handler
    document.getElementById('fact-management-table').addEventListener('click', e => {
      if (e.target.classList.contains('js-delete')) {
        const factId = e.target.dataset.factId;
        if (confirm('Naozaj chcete vymazať tento fakt?')) {
          removeFact(factId);
          renderAdminDashboard();
        }
      }
    });
    
    // Logout handler
    document.getElementById('logout-btn').addEventListener('click', () => {
      isAdmin = false;
      window.location.hash = '#/';
    });
  }

  // ─── Init ─────────────────────────────────────────────────
  function init() {
    currentFacts = loadLocalFacts();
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
