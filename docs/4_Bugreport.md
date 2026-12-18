# 4. BUGREPORT ÉS HIBAJEGYZÉK — MEOWZEUM

**Meowzeum Webalkalmazás Defect Tracking & Bug Report Documentation**

## 1. Bevezetés

Ez a dokumentum a **Meowzeum** projekt fejlesztése és tesztelése során azonosított hibákat, azok reprodukálásának lépéseit, valamint a megoldásuk állapotát tartalmazza időrendi sorrendben (**2026. október 26. – december 12.**).

## 2. Részletes Hibajegyzék

* **BUG-01: Monorepo csomag útvonal elnevezési hiba**

  * **Reprodukálás lépései:**

    1. Navigálj a megosztott típusokat és API-kat hívó komponensekhez.

    2. A monorepo útvonalkezelése hibásan volt elnevezve, emiatt hivatkozási hibák léptek fel.

  * **Alkalmazott javítás:** A csomagok elnevezési logikáját frissítettük a helyes `@Meowzeum/shared-types` működéshez.

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-02: Kód duplikációk a szerkezetben**

  * **Reprodukálás lépései:**

    1. Vizsgáld meg az `apps/api` és `apps/web` közös logikáit.

    2. Felesleges és ismétlődő kódrészletek lassították a fordítást.

  * **Alkalmazott javítás:** A duplikációkat eltávolítottuk egy karbantartó commit keretében.

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-03: Hiányos macska adatlap logika**

  * **Reprodukálás lépései:**

    1. Nyisd meg a macska részletező nézetet és kérdezd le a tulajdonságokat.

    2. Az adatok betöltése vagy a struktúra nem volt teljes körű.

  * **Alkalmazott javítás:** Kijavítottuk a logikát a backend és frontend oldalon is (*better cat detail logic*).

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-04: Hiányzó E2E tesztek a hibaoldalakon**

  * **Reprodukálás lépései:**

    1. Futtasd a CI/CD tesztelési csővezetéket.

    2. A 404-es és globális hibaoldalra kezdetben nem készült Cypress teszt.

  * **Alkalmazott javítás:** Megírtuk és sikeresen lefuttattuk a `NotFoundPage.cy.ts` és `globalErrorPage.cy.ts` E2E teszteket.

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-05: Hibás hibaüzenet szövegezés**

  * **Reprodukálás lépései:**

    1. Válts ki egy szándékos rendszerhibát (`?triggerError=true`).

    2. A hibaoldal szövege nem volt megfelelően formázva / megfogalmazva.

  * **Alkalmazott javítás:** Az `error-text-patch` ág keretében a megjelenített szöveget pontosítottuk.

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-06: Kisbetűs/nagybetűs import hiba a `__root.tsx`-ben Vercel/Nitro build során**

  * **Reprodukálás lépései:**

    1. Futtasd a Vercel / Nitro produkciós buildet a deploy konfiguráció hozzáadása után.

    2. A `__root.tsx` fájlban kisbetűs import útvonalak szerepeltek (`#/components/error/notFoundPage`), miközben a mappanév nagybetűs (`Error`), ezért a CI build `0/1` státusszal hibázott.

  * **Alkalmazott javítás:** A `fix: imports in __root.tsx fixed` commitban javítottuk az import útvonalak írásmódját, így a CI (`1/1`) sikeresen lefutott.

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-07: SSR hidratációs késleltetés a bejelentkezési jelszó-kapcsolón**

  * **Reprodukálás lépései:**

    1. Nyisd meg a `/pages/auth` oldalt Cypress E2E tesztkörnyezetben, és kattints azonnal a `Show` gombra.

    2. A React hidratáció befejeződése előtt az input mező típusa `password` maradhat.

  * **Alkalmazott javítás:** A `LoginComponents.cy.ts` tesztfájlba hidratáció-várakozó segédfüggvényeket építettünk be.

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-08: Fejléc görgetési hiba, hibás horgonylinkek és duplikált navbar a nyitóoldalon**

  * **Reprodukálás lépései:**

    1. Nyisd meg a kezdőlapot a globális Header és Footer integrációja után.

    2. A navigációs görgetés akadozott, hiányoztak az auth gombok, rossz navigációs hash szerepelt a fejlécben, és a home oldalon duplikált navbar jelent meg.

  * **Alkalmazott javítás:** Javítottuk a navigációs görgetést (`42e932b`), pótoltuk a hiányzó auth gombokat (`90763f9`), eltávolítottuk a duplikált navbart (`f0b64c4`) és javítottuk a fejléc hash útvonalát (`b84c7c5`).

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-09: Elírások a hitelesítési függvényekben és hiányzó bemeneti validáció**

  * **Reprodukálás lépései:**

    1. Vizsgáld meg a `userlogin` és `userregistration` hívásokat, valamint küldj be hibás formátumú űrlapadatokat.

    2. Elgépelések szerepeltek a függvénynevekben, és hiányzott a szigorú kliens- és szerveroldali bemeneti validáció.

  * **Alkalmazott javítás:** Javítottuk az elírásokat (`07e0860`, `PR #7`), hozzáadtuk a bemeneti validációt (`b0bfdf1`), majd a regex ellenőrzéseket Zod sémákra cseréltük (`8be4127`).

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-10: Hibás alapértelmezett avatar útvonal és környezeti változó hiba**

  * **Reprodukálás lépései:**

    1. Indítsd el a frontend-backend kapcsolatot és töltsd be a felhasználói avatart.

    2. Az alapértelmezett avatar útvonala hibás volt, és környezeti változó hiba lépett fel a szerverkapcsolatnál.

  * **Alkalmazott javítás:** Javítottuk az alapértelmezett avatar útvonalát (`90f14ed`) és a környezeti változó konfigurációt (`e141877`).

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-11: Hibás REST metódus és kezdetben nem működő token-hitelesítés / hiányzó profilkép**

  * **Reprodukálás lépései:**

    1. Nyisd meg a profilkezelő felületet és teszteld a token alapú hitelesítést.

    2. Kezdetben hibás REST metódus miatt a token auth nem működött megfelelően, és hiányzott a profilkép / felhasználói ikon a fejlécből.

  * **Alkalmazott javítás:** Javítottuk a hibás REST metódust (`f5539a8`), átstrukturáltuk a JWT generálást és közös típusokat (`6286d44`), hozzáadtuk a felhasználói ikont a fejléchez és profilhoz (`eff0f2c`), valamint beépítettük az automatikus token-frissítést (`20c3850`, `PR #21`).

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-12: Titkos kulcsok kezelése, védetlen auth útvonalak és elavult `createauthrouter` hivatkozás**

  * **Reprodukálás lépései:**

    1. Futtasd a komponens- és integrációs teszteket (`9d10122`), majd ellenőrizd az auth router és API útvonalnevek működését.

    2. A titkos kulcsok nem környezeti változókban voltak, az auth útvonalak nem voltak védettek, hibás API útvonalnevek és elavult `createauthrouter` hivatkozások szerepeltek, továbbá a visszatérési objektumban felesleges avatar mező maradt.

  * **Alkalmazott javítás:** A titkos kulcsokat környezeti változókba helyeztük és levédtük az auth útvonalakat (`5627bb4`), javítottuk az API útvonalneveket (`6d42353`), eltávolítottuk az avatar mezőt a visszatérési objektumból (`cd0fe53`) és töröltük az elavult `createauthrouter` hivatkozást (`43799df`).

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-13: Internal Server Error a hiányzó `JWT_SECRET` és a plaintext szerverválaszok miatt**

  * **Reprodukálás lépései:**

    1. Indítsd el a bejelentkezést és a közösségi posztok lekérdezését a Turso adatbázisra váltás után.

    2. A szerver 500-as *Internal Server Error* hibát dobott a hiányzó `JWT_SECRET` változó miatt, emellett JSON helyett plaintext üzeneteket küldött, ami kliensoldali feldolgozási hibát okozott.

  * **Alkalmazott javítás:** Beállítottuk a `JWT_SECRET` környezeti változót (`c81f31a`, `b3337a2`), átállítottuk a szervert egységes JSON üzenetek küldésére (`58f1ec8`), javítottuk a posztlistázást (`f657ad6`) és módosítottuk a lábléc hivatkozását (`7a1ff7f`).

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-14: Az `/auth` útvonal hiánya az útvonalfából (`routeTree`) integráció után**

  * **Reprodukálás lépései:**

    1. Navigálj a `/auth` útvonalra a közösségi oldal és az új router struktúra összefésülése után.

    2. Az `/auth` útvonal kiesett az útvonaltáblázatból, így a hitelesítési nézet nem volt elérhető.

  * **Alkalmazott javítás:** A `fix: /auth added back into routes` commitban (`d709f8e`) visszaillesztettük az `/auth` útvonalat a `routeTree`-be.

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-15: Kódbázisban maradt token/API kulcs stringek, kikommentezett e-mail küldés és elavult tesztfájlok**

  * **Reprodukálás lépései:**

    1. Vizsgáld meg a forráskódot és a régi teszteket december 1-jén (`54c5c39` – `8c4776c`).

    2. Hardcoded token és API kulcs stringek maradtak a kódban, az e-mail küldési logika ki volt kommentezve, hiányzott az *About* gomb a fejlécből, és hibás régi tesztfájlok (`community`, `communityauth`, `auth`, `authsession`) rontották a CI futást.

  * **Alkalmazott javítás:** Eltávolítottuk a token és API kulcs stringeket (`8c4776c`, `f986acd`, `48b33bc`), visszakapcsoltuk az e-mail küldési logikát (`a64ca07`), visszaállítottuk az *About* gombot (`d3ce493`), töröltük a hibás régi teszteket és nem használt `webcomps` fájlokat (`20cd40a`), majd finomítottuk az új fejléc integrációját (`af4795b`).

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-16: CORS `PATCH` tiltás, megmaradó süti fióktörléskor, rögzített e-mail időbélyeg és szóközös regisztrációs nevek**

  * **Reprodukálás lépései:**

    1. Teszteld a profil módosítást (`PATCH`), a fióktörlést, az e-mail küldés időpontját, a kizárólag szóközökből álló nevekkel történő regisztrációt és az üres macska-adatbázis lekérdezését (`56388a5` – `ad46176`).

    2. Az auth CORS nem engedélyezte a `PATCH` metódust (és duplikált `POST`-ot tartalmazott), fióktörlés után érvényes maradt a token süti, az e-mail időbélyeg a szerver indulásakor rögzült, az üres macska-adatbázis hibát okozott a `get-all-properties` útvonalon, a profiloldalon pedig felesleges `QueryClient` maradt.

  * **Alkalmazott javítás:** Engedélyeztük a `PATCH`-et és töröltük a duplikált `POST`-ot a CORS-ból (`42e5152`), lejárattuk a token sütit fióktörléskor (`4e06596`), hívásonként számoltuk az e-mail időt (`d2524d5`), kezeltük az üres adatbázist (`0ba144b`), eltávolítottuk a felesleges `QueryClient`-et (`4d9770d`), és bevezettük a szóköz-vágást (`trim`) a regisztrációnál (`ad46176`).

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-17: Hardcoded `localhost` hivatkozások a frontendben és hiányzó macskainformációk (`PR #28`)**

  * **Reprodukálás lépései:**

    1. Nyisd meg az alkalmazást és az új `api-page` felületet élesített környezeti beállításokkal (`5bccbfa` – `2ffb21f`).

    2. A frontend több pontján hardcoded `localhost` címek szerepeltek az `env.API_URL` helyett, emellett hiányoztak egyes macskainformációk a lekérdezésekből.

  * **Alkalmazott javítás:** Átállítottuk az `API_URL`-t a környezeti változóra (`248c9c5`), eltávolítottuk az összes `localhost` hivatkozást a frontendből (`2110139`), visszaállítottuk a hiányzó macskainformációkat (`5bccbfa`), és eltávolítottuk a felesleges navigációs pontot a láblécből (`019a95a`).

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-18: Hiányzó belső API kulcs a TanStack Start közösségi backendjében (`PR #29`)**

  * **Reprodukálás lépései:**

    1. Indíts közösségi műveletet a TanStack Start backend rétegén keresztül a védett végpontok bevezetése után (`c18ce87`, `PR #29`).

    2. A kérés jogosultsági hibával elutasításra került, mivel a TanStack Start közösségi backendjéből hiányzott a belső API kulcs (`INTERNAL_API_KEY`).

  * **Alkalmazott javítás:** Pótoltuk a hiányzó belső API kulcsot a TanStack Start közösségi backend konfigurációjában (`c18ce87`, `PR #29`).

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-19: Nem macskát ábrázoló képek a `getacat` lekérdezésben és alacsony AI konfidencia-küszöb**

  * **Reprodukálás lépései:**

    1. Kérj le képeket a `getacat` modulon keresztül (`e041a0a`, `3b67315`).

    2. A külső képforrásból időnként nem macskát (pl. embereket) ábrázoló felvételek is megjelentek a felhasználók számára, és a modell konfidencia-küszöbe túl alacsony volt a határesetek kiszűréséhez.

  * **Alkalmazott javítás:** Kiszerveztük a képelemzési logikát a `checkforcat.ts` modulba megemelt modell-konfidencia küszöbbel (`3b67315`), és bekötöttük a `getacat` képek megjelenítés előtti AI szűrését (`e041a0a`).

  * **Státusz:** `[MEGOLDOVA]`

* **BUG-20: Hibás metódushívás a `registration.ts` fájlban**

  * **Reprodukálás lépései:**

    1. Futtasd a regisztrációs folyamatot és a hozzá tartozó ellenőrzéseket (`3817f8e`).

    2. A `registration.ts` fájlban hibás metódushívás szerepelt, ami futásidejű hibát okozott a regisztráció során.

  * **Alkalmazott javítás:** A `fix: wrong methode call fixed in registration.ts` commitban (`3817f8e`) javítottuk a hibás metódushívást, így minden CI ellenőrzés (`4/4`) sikeresen lefutott.

  * **Státusz:** `[MEGOLDOVA]`