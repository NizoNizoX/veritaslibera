// ===================================================================
// Veritas Libera — App (Kauza Gorila Edition)
// Single-page application, no dependencies
// ===================================================================

(() => {
  'use strict';

  // ─── State ────────────────────────────────────────────────
  let currentRoute = '#/gorila';
  let isAdmin = false;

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
      renderGorilaArticle();
    } else if (currentRoute === '#/about') {
      renderAboutPage();
    } else {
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

  // ─── Render Homepage ─────────────────────────────────────
  function renderHomePage() {
    const app = document.getElementById('app');
    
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
          <a href="#/gorila" class="btn btn-primary">🦍 Čítať celý článok</a>
          <a href="#/about" class="btn btn-secondary">ℹ️ O projekte</a>
        </div>
        
        <section class="section-gap">
          <h2 class="heading-md" style="text-align:center;">Odkazy</h2>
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

  // ─── Render Gorila Article (single page, not cards) ──────
  function renderGorilaArticle() {
    const app = document.getElementById('app');
    
    app.innerHTML = `
      <div class="page article-page">
        <article class="main-article">
          <header>
            <span class="text-overline">Verejný priestor pre overené fakty</span>
            <h1 class="heading-xl">🦍 Kauza Gorila</h1>
            <p class="text-subtitle">Kompletný prehľad najväčšej politickej korupčnej aféry v histórii nezávislého Slovenska — od počiatkov odpočúvania po dnešné sudné rozhodnutia.</p>
          </header>

          <!-- ===== INTRO / SUMMARY ===== -->
          <section class="article-section fade-in-up">
            <h2 class="heading-md">Úvod</h2>
            <p><strong>Kauza Gorila</strong> je najväčšia politická korupčná aféra na Slovensku v histórii nezávislého štátu. Zvuková nahrávka s názvom <em>"Gorila"</em> má približne <strong>39 hodín dĺžky</strong> a obsahuje diskusie medzi prominentnými politikmi a biznismenmi.</p>
            <p>Nahrávky boli vytvorené v rokoch <strong>2005–2006</strong> na Bratislavskom paneláku č. 18, kde bolo umiestnené odpočúvacie zariadenie SIS. Odpočúvanie bolo realizované <strong>bez súhlasu sudcu a bez legálneho podkladu</strong>.</p>
            <p>V novembri <strong>2011</strong> boli nahrávky anonymne zverejnené na internete, čo spustilo masívnu verejnú debatu a protestný pohyb. Podľa analýzy SME obsahuje nahrávka cca <strong>60 000 slovných výrazov</strong> medzi <strong>60 osobami</strong>.</p>
            <p>Hlavným nositeľom nahrávok bol <strong>Jaroslav Haščák</strong>, spoluzakladateľ skupiny Penta Investments.</p>
            
            <p class="text-small"><strong>Zdroje:</strong> 
              <a href="https://en.wikipedia.org/wiki/Gorilla_scandal" target="_blank" rel="noopener">Wikipedia — Gorilla scandal</a> ·
              <a href="https://www.sme.sk/c/23486331/zvukove-nahavky-gorila-pozrite-vsetko" target="_blank" rel="noopener">SME — Zvukové nahrávky Gorila</a> ·
              <a href="https://spectator.sme.sk/politics-and-society/c/gorilla-a-slovakian-political-scandal" target="_blank" rel="noopener">The Slovak Spectator</a> ·
              <a href="https://crimecases.in/post/gorilla-affair" target="_blank" rel="noopener">CrimeCases</a>
            </p>
          </section>

          <!-- ===== KEY FIGURES ===== -->
          <section class="article-section fade-in-up fade-in-up-delay-1">
            <h2 class="heading-md">Kľúčové postavy</h2>
            <ul class="article-list">
              <li><strong>Robert Fico</strong> — predseda strany Smer-SD, dlhoročný premiér SR. Na nahrávkach sa objavuje v rozhovoroch s Haščákom.</li>
              <li><strong>Jaroslav Haščák</strong> — spoluzakladateľ Penta Investments, hlavný nositeľ nahrávok.</li>
              <li><strong>František Határ</strong> — tajomník Roberta Fica, stretnutý s Haščákom na nahrávke dňa 18. júna 2006.</li>
              <li><strong>Daniel Lipšic</strong> — minister vnútra, ktorý umožnil sprístupnenie nahrávok verejnosti.</li>
              <li><strong>Zoltán Varga</strong> — bývalý policajt, vlastník bytu č. 18, kde bolo odpočúvanie realizované.</li>
              <li><strong>Ľubomír Galko</strong> — bývalý minister obrany, podal trestné oznámenie v januári 2012.</li>
              <li><strong>Ivan Gašparovič</strong> — prezident SR, kritik konania vlády v kauze Gorila.</li>
            </ul>
            <p class="text-small"><strong>Zdroje:</strong> 
              <a href="https://en.wikipedia.org/wiki/Robert_Fico" target="_blank" rel="noopener">Wikipedia — Robert Fico</a> ·
              <a href="https://crimecases.in/post/gorilla-affair" target="_blank" rel="noopener">CrimeCases</a> ·
              <a href="https://hudoc.echr.coe.int/" target="_blank" rel="noopener">ECtHR — Zoltán Varga v. Slovakia</a> ·
              <a href="https://www.teraz.sk/slovensko/chronologia-udalosti-v-slovenskej-repu/33122/clanok.html" target="_blank" rel="noopener">Teraz.sk</a>
            </p>
          </section>

          <!-- ===== TIMELINE ===== -->
          <section class="article-section fade-in-up">
            <h2 class="heading-md">Časová os udalostí</h2>
            
            <div class="timeline">
              <div class="timeline-item">
                <div class="timeline-date">23. november 2005</div>
                <p>Bratislavský krajský súd vydal rozsudok na odpočúvanie bytu č. 18 na Bratislavskom paneláku.</p>
                <p class="text-small"><a href="https://hudoc.echr.coe.int/" target="_blank" rel="noopener">Zdroj: HUDOC ECtHR</a></p>
              </div>
              
              <div class="timeline-item">
                <div class="timeline-date">18. máj 2006</div>
                <p>Druhý súdny rozsudok na odpočúvanie.</p>
                <p class="text-small"><a href="https://www.ta3.com/clanek/978781/after-years-of-litigation-hascak-has-lived-to-see-the-end-the-constitutional-court-has-ruled-that-the-sis-must-finally-destroy-the-gorilla-recordings" target="_blank" rel="noopener">Zdroj: TA3</a></p>
              </div>
              
              <div class="timeline-item">
                <div class="timeline-date">18. jún 2006</div>
                <p>Haščák sa stretol s Františkom Határom, pobočníkom Roberta Fica. Počas schôdzky Haščák ponúkol Hatarovi financovanie strany Smer-SD pre ľudí, ktorí pomáhali v kampani.</p>
                <p class="text-small"><a href="https://www.youtube.com/watch?v=fRnYZBaZfCI" target="_blank" rel="noopener">🎬 YouTube nahrávka</a></p>
              </div>
              
              <div class="timeline-item">
                <div class="timeline-date">25. november 2011</div>
                <p>Nahrávky boli anonymne uverejnené na internete. Spustili masívnu verejnú debatu.</p>
                <p class="text-small"><a href="https://www.sme.sk/c/23486331/zvukove-nahavky-gorila-pozrite-vsetko" target="_blank" rel="noopener">Zdroj: SME</a></p>
              </div>
              
              <div class="timeline-item">
                <div class="timeline-date">9. január 2012</div>
                <p>Ľubomír Galko podal trestné oznámenie. Daniel Lipšic zriadil špecializovaný tím kriminalistov.</p>
                <p class="text-small"><a href="https://www.teraz.sk/slovensko/chronologia-udalosti-v-slovenskej-repu/33122/clanok.html" target="_blank" rel="noopener">Zdroj: Teraz.sk</a></p>
              </div>
              
              <div class="timeline-item highlight">
                <div class="timeline-date">27. január 2012</div>
                <p><strong>Prvý masívny protest proti Gorile na Námestí SNP v Bratislave.</strong> Niekoľko tisíc ľudí všetkých vekových kategórií prekonalo zátarasy pred Národnou radou SR. Protestujúci obhádzali prezidentský palác desiatkami banánov a skandovali "vlastizrada" a "odstúpiť". Organizátori prečítali 10 bodov požiadaviek, vrátane posunu predčasných volieb z marca na september.</p>
                <p class="text-small"><a href="https://sita.sk/ulicami-bratislavy-sa-ozyvalo-dost-bolo-goril/" target="_blank" rel="noopener">Zdroj: SITA</a> · <a href="https://www.noviny.sk/slovensko/99390-protestujuci-proti-gorile-si-zmylili-adresu-tvrdi-gasparovic" target="_blank" rel="noopener">Zdroj: Noviny.sk</a></p>
              </div>
              
              <div class="timeline-item">
                <div class="timeline-date">Marzec 2012</div>
                <p>Voľby do NR SR. Kauza Gorila mala zásadný dopad na výsledky volieb.</p>
                <p class="text-small"><a href="https://en.wikipedia.org/wiki/Gorilla_scandal" target="_blank" rel="noopener">Zdroj: Wikipedia</a></p>
              </div>
              
              <div class="timeline-item">
                <div class="timeline-date">2019 – Október</div>
                <p>Zverejnenie audionahrávok na YouTube — viacero sekcií nahrávky (Fico &amp; Haščák, Haščák &amp; Határ).</p>
                <p class="text-small">
                  <a href="https://www.youtube.com/watch?v=bylUdU7VCW4" target="_blank" rel="noopener">🎬 Fico & Haščák (59:17)</a> ·
                  <a href="https://www.youtube.com/watch?v=02JUTjxaeec" target="_blank" rel="noopener">🎬 Haščák & Fico od 29:30</a> ·
                  <a href="https://www.youtube.com/watch?v=fRnYZBaZfCI" target="_blank" rel="noopener">🎬 Haščák & Határ (12:22)</a> ·
                  <a href="https://www.youtube.com/watch?v=Ln70lp2fK3U" target="_blank" rel="noopener">🎬 Výber z 39h (01:40)</a> ·
                  <a href="https://www.youtube.com/watch?v=2KJ2Ufi8sTo" target="_blank" rel="noopener">🎬 Haščák & Határ (31:46)</a>
                </p>
              </div>
              
              <div class="timeline-item">
                <div class="timeline-date">Koncom roka 2020</div>
                <p>Jaroslav Haščák bol obvinený zo súvislosti s Gorilou.</p>
                <p class="text-small"><a href="https://crimecases.in/post/gorilla-affair" target="_blank" rel="noopener">Zdroj: CrimeCases</a></p>
              </div>
              
              <div class="timeline-item">
                <div class="timeline-date">December 2021</div>
                <p>Obvinenia voči Haščákovi boli stiahnuté.</p>
                <p class="text-small"><a href="https://crimecases.in/post/gorilla-affair" target="_blank" rel="noopener">Zdroj: CrimeCases</a></p>
              </div>
              
              <div class="timeline-item">
                <div class="timeline-date">September 2022</div>
                <p>Obvinení ďalší účastníci kauzy Gorila.</p>
                <p class="text-small"><a href="https://crimecases.in/post/gorilla-affair" target="_blank" rel="noopener">Zdroj: CrimeCases</a></p>
              </div>
              
              <div class="timeline-item highlight">
                <div class="timeline-date">29. január 2025</div>
                <p><strong>Ústavný súd SR rozhodol, že SIS porušila právo Haščáka na súkromie a nariadil zničiť všetky výsledky odpočúvania.</strong></p>
                <p class="text-small"><a href="https://www.ta3.com/clanek/978781/after-years-of-litigation-hascak-has-lived-to-see-the-end-the-constitutional-court-has-ruled-that-the-sis-must-finally-destroy-the-gorilla-recordings" target="_blank" rel="noopener">Zdroj: TA3</a></p>
              </div>
              
              <div class="timeline-item">
                <div class="timeline-date">30. január 2025</div>
                <p>Najvyšší súd SR zamietol odvolanie Haščáka proti nárokovaniu peňažných náhrad.</p>
                <p class="text-small"><a href="https://crimecases.in/post/gorilla-affair" target="_blank" rel="noopener">Zdroj: CrimeCases</a></p>
              </div>
            </div>
          </section>

          <!-- ===== FINANCIAL DETAILS ===== -->
          <section class="article-section fade-in-up">
            <h2 class="heading-md">Finančné zložky</h2>
            <ul class="article-list">
              <li>Na nahrávkach sa diskutuje platba <strong>500 000 €</strong> pre stranu Smer-SD.</li>
              <li>Haščák diskutoval odkazy peniazi cez účet Kancelária pre podporu nadácií.</li>
              <li>Ponuka zahŕňala neoficiálne financovanie strany Smer-SD pre ľudí, ktorí pomáhali v kampani.</li>
              <li>Haščák ponúkol Határovi aj pomoc s firmou, ktorá mala mať špecifické podmienky.</li>
              <li>Na nahrávkach sa objavil návrh na získanie výhodných štátnych zakázok pre Penta.</li>
            </ul>
            <p class="text-small"><strong>Zdroje:</strong> 
              <a href="https://www.sme.sk/c/23486331/zvukove-nahavky-gorila-pozrite-vsetko" target="_blank" rel="noopener">SME — Nahrávky</a> ·
              <a href="https://www.youtube.com/watch?v=fRnYZBaZfCI" target="_blank" rel="noopener">YouTube — Haščák & Határ</a> ·
              <a href="https://www.youtube.com/watch?v=2KJ2Ufi8sTo" target="_blank" rel="noopener">YouTube — Obchody</a> ·
              <a href="https://en.wikipedia.org/wiki/Gorilla_scandal" target="_blank" rel="noopener">Wikipedia</a>
            </p>
          </section>

          <!-- ===== COURT DECISIONS ===== -->
          <section class="article-section fade-in-up">
            <h2 class="heading-md">Sudné rozhodnutia</h2>
            <ul class="article-list">
              <li><strong>12. januára 2012</strong> — Ústavný súd SR potvrdil, že odpočúvanie bolo povolené agentúrou SIS.</li>
              <li><strong>2012</strong> — Ústavný súd SR zrušil mandáty na odpočúvanie bytu č. 18 ako nezákonné.</li>
              <li><strong>21. júna 2022</strong> — Európsky súd pre ľudské práva (ESĽP) uznal porušenie článku 8 EHP (právo na súkromie) a rozhodol, že implementácia mandate bola "nie v súlade so zákonom".</li>
              <li><strong>25. júna 2019</strong> — ESĽP v prípade Zoltán Varga v. Slovakia uznal uloženie analytického materiálu ako nezákonné.</li>
              <li><strong>29. januára 2025</strong> — Ústavný súd SR nariadil SIS zničiť všetky zvukové záznamy týkajúce sa Haščáka.</li>
              <li><strong>30. januára 2025</strong> — Najvyšší súd SR zamietol odvolanie Haščáka.</li>
              <li><strong>Do dnes žiadne konečné verdikt</strong> nebolo dosiaľ ohlásené v trestnom stíhaní Haščáka a ďalších.</li>
            </ul>
            <p class="text-small"><strong>Zdroje:</strong> 
              <a href="https://hudoc.echr.coe.int/" target="_blank" rel="noopener">ECtHR — Haščák v. Slovakia</a> ·
              <a href="https://eulawlive.com/secret-slovakian-surveillance-operation-was-not-lawful-and-violated-applicants-right-to-respect-for-private-life-ecthr-rules/" target="_blank" rel="noopener">EU Law Live</a> ·
              <a href="https://www.ta3.com/clanek/978781/after-years-of-litigation-hascak-has-lived-to-see-the-end-the-constitutional-court-has-ruled-that-the-sis-must-finally-destroy-the-gorilla-recordings" target="_blank" rel="noopener">TA3</a> ·
              <a href="https://spectator.sme.sk/politics-and-society/c/recordings-from-gorilla-were-destroyed-in-2008" target="_blank" rel="noopener">Spectator SME</a> ·
              <a href="https://crimecases.in/post/gorilla-affair" target="_blank" rel="noopener">CrimeCases</a>
            </p>
          </section>

          <!-- ===== PROTEST MOVEMENT ===== -->
          <section class="article-section fade-in-up">
            <h2 class="heading-md">Protestný pohyb</h2>
            <p>Protest Gorila bol hromadný občiansky protest, ktorý sa konal v januári 2012. Na prvom proteste bolo niekoľko tisíc ľudí všetkých vekových kategórií.</p>
            <ul class="article-list">
              <li>Protestujúci skandovali "<strong>vlastizrada</strong>" a "<strong>odstúpiť</strong>" pred Národou radou SR.</li>
              <li>Organizátori prečítali <strong>10 bodov požiadaviek</strong> protestujúcich.</li>
              <li>Protestujúci požadovali okamžité zbavenie mlčanlivosti orgánov a odstúpenie politikov zo spisu.</li>
              <li>Protestujúci požadovali posun predčasných volieb z marca 2012 na september.</li>
            </ul>
            <p class="text-small"><strong>Zdroje:</strong> 
              <a href="https://sita.sk/ulicami-bratislavy-sa-ozyvalo-dost-bolo-goril/" target="_blank" rel="noopener">SITA — Protesty</a> ·
              <a href="https://www.noviny.sk/slovensko/99390-protestujuci-proti-gorile-si-zmylili-adresu-tvrdi-gasparovic" target="_blank" rel="noopener">Noviny.sk</a>
            </p>
          </section>

          <!-- ===== AUDIO RECORDINGS SECTION ===== -->
          <section class="article-section fade-in-up">
            <h2 class="heading-md">🎬 Audionahrávky na YouTube</h2>
            <p>Na YouTube je dostupných viacero sekcií originálnej nahrávky Gorila:</p>
            
            <div class="video-grid">
              <div class="video-card">
                <iframe width="100%" height="315" src="https://www.youtube.com/embed/bylUdU7VCW4" title="Fico a Haščák" frameborder="0" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe>
                <h3>Fico a Haščák</h3>
                <p class="text-small">Dĺžka: 59:17 min. Haščák začína schôdzku slovami "Dal by som si obyčajnú kolu." Rozprávajú o čistiacich procesoch v Smere po voľbách 2002.</p>
                <a href="https://www.youtube.com/watch?v=bylUdU7VCW4" target="_blank" rel="noopener">Original →</a>
              </div>
              
              <div class="video-card">
                <iframe width="100%" height="315" src="https://www.youtube.com/embed/02JUTjxaeec" title="Haščák a Fico od 29:30" frameborder="0" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe>
                <h3>Haščák a Fico na nahrávke</h3>
                <p class="text-small">Dĺžka: 59:18 min. Pasáž, ktorá zachytáva údajný rozhovor Haščáka s Ficom sa začína od 29 hodín a 30 minút.</p>
                <a href="https://www.youtube.com/watch?v=02JUTjxaeec" target="_blank" rel="noopener">Original →</a>
              </div>
              
              <div class="video-card">
                <iframe width="100%" height="315" src="https://www.youtube.com/embed/fRnYZBaZfCI" title="Haščák a Határ" frameborder="0" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe>
                <h3>Haščák a Határ — financovanie</h3>
                <p class="text-small">Dĺžka: 12:22 min. Neoficiálne peniaze pre Smer rozoberal Haščák s Határom, vtedajším pobočníkom Roberta Fica.</p>
                <a href="https://www.youtube.com/watch?v=fRnYZBaZfCI" target="_blank" rel="noopener">Original →</a>
              </div>
              
              <div class="video-card">
                <iframe width="100%" height="315" src="https://www.youtube.com/embed/Ln70lp2fK3U" title="Výber z 39hodinovej nahrávky" frameborder="0" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe>
                <h3>Výber z 39-hodinovej nahrávky</h3>
                <p class="text-small">Dĺžka: 01:40 min. Čo sa bavia Fico s Haščákom na úvod stretnutia.</p>
                <a href="https://www.youtube.com/watch?v=Ln70lp2fK3U" target="_blank" rel="noopener">Original →</a>
              </div>
              
              <div class="video-card">
                <iframe width="100%" height="315" src="https://www.youtube.com/embed/2KJ2Ufi8sTo" title="Haščák a Határ — obchody" frameborder="0" allowfullscreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"></iframe>
                <h3>Haščák a Határ — obchody</h3>
                <p class="text-small">Dĺžka: 31:46 min. Haščák prosí Határa, aby odkomunikoval so šéfom jednu spoločnosť.</p>
                <a href="https://www.youtube.com/watch?v=2KJ2Ufi8sTo" target="_blank" rel="noopener">Original →</a>
              </div>
            </div>
          </section>

          <!-- ===== FOOTER ===== -->
          <footer class="article-footer">
            <hr/>
            <div class="article-footer-content">
              <p class="text-large"><strong>Autor:</strong> Kurátorský tím Veritas Libera</p>
              <p class="text-small">Všetky informácie majú overiteľné zdroje. Posledná aktualizácia: január 2025.</p>
              <div class="cta-row" style="margin-top:1rem;">
                <a href="#/" class="btn btn-secondary">← Domov</a>
                <a href="#/about" class="btn btn-secondary">O projekte →</a>
              </div>
            </div>
          </footer>
        </article>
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
              <div class="stat-value">68</div>
              <div class="stat-label">Počet faktov</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">8</div>
              <div class="stat-label">Kategórií</div>
            </div>
          </div>
          
          <div class="cta-row" style="margin-top:2rem;">
            <a href="#/" class="btn btn-secondary">← Domov</a>
            <a href="#/gorila" class="btn btn-secondary">Článok Gorila</a>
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
