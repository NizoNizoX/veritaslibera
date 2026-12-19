# Spúšťací prompt — nová session Veritas Libera

Skopíruj bloku nižšie do novej session. Model session: **deepseek-chat** alebo
**gemini-flash-lite** — nikdy DashScope/qwen (content filter zabíja krimi/politické texty).

---

Pracuj na archíve kauz Veritas Libera, repozitár https://github.com/NizoNizoX/veritaslibera.

1. `git clone https://github.com/NizoNizoX/veritaslibera.git` a načítaj si do kontextu
   `HANDOFF.md` (aktuálny stav, pravidlá, pipeline), potom `AGENTS.md` a `RUNBOOK-DEEPSEEK.md`
   (generovanie kariet krok za krokom).
2. Texty kariet generuj výlučne deepseek-chat alebo gemini-flash-lite. Nikdy DashScope/qwen.
3. Nové karty: vlastná vetva → triplet `.md/.en/.sk.json` + sidecar `vk-dates/` → PR na `main`.
   CI `validate` musí byť zelená. Priamy push na `main` nerob (branch protection; merge a deploy
   robí len owner session).
4. Úloha dnes: [DOPLŇ — napr. „radar kolo4: nájdi 5 DE kandidátov (Stegmann/AfD financovanie,
   Siemens–Gazprom, …) s 3+ overiteľnými zdrojmi, zapíš radar-digest-kolo4.md, potom generuj
   karty podľa RUNBOOKu a otvor PR"]

---

Pozn.: ak chceš, aby session aj mergovala/deployla (admin bypass protectie), musí to byť
interaktívna owner session s tvojím `gh` — delegované/background session majú zakázaný push.
