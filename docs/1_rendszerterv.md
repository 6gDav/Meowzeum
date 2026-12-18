# 1. RENDSZERTERV — MEOWZEUM
**Meowzeum Webalkalmazás Architecture & System Design Specification**

---

## 1. A Rendszer Általános Felépítése

A **Meowzeum** egy modern, monorepo architektúrára épülő teljes körű (*full-stack*) webalkalmazás, amely a **TanStack Start (React 19)** frontendet, a **Hono API** backendet, a **Turso (libSQL / SQLite)** relációs adatbázist, a **TanStack AI** alapú képelemző és tartalomvalidáló alrendszert, valamint a megosztott **Zod** típusdefiníciókat egységes munkaterületben (`apps/web`, `apps/api`, `packages/shared-types`) kezeli. A rendszer architektúrája teljes mértékben komponens-alapú, típusbiztos és felhőalapú futtatásra optimalizált.

A teljes fejlesztési ciklus során (**2026. október 26. – december 12.**) az összes alap- és kiegészítő modul beépült a végleges `main` ágba:
- Elkészültek a macskás adat- és képvégpontok (`PR #2`, `PR #5`), az egyedi 404 és globális hibaoldalak (`PR #3`), a gyökérkomponens és Vercel/Nitro deployment konfiguráció (`PR #4`).
- Megvalósult a felhasználói hitelesítési felület és kurzor-követő SVG kabala (`PR #6`), a nyitóoldal, üdvözlőoldal és globális fejléc/lábléc (`PR #10`–`#13`).
- Beépült a Zod validációra épülő hitelesítési logika és védett végpontok (`PR #7`, `PR #14`, `PR #16`, `PR #17`), a JWT süti alapú felhasználói profil-, fióktörlés- és rekordmódosító modul (`PR #21`, `PR #22`), a Turso adatbázis-réteg, valamint a közösségi posztoló és kedvelő (*Community Page*) rendszer TanStack AI képtartalom-ellenőrzéssel.
- **December 1–6. között** megtörtént a hardcoded token és API kulcs karakterláncok teljes kivezetése (`8c4776c`, `f986acd`, `48b33bc`), az e-mail küldési logika élesítése és dinamikus időbélyeg-számítása (`a64ca07`, `d2524d5`), a fejléc és az *About* gomb integrációja (`af4795b`, `d3ce493`), a `PATCH` CORS jogosultság és a fióktörléskori süti-érvénytelenítés javítása (`42e5152`, `4e06596`), a teljes `jsdom` + Testing Library alapú egység- és integrációs tesztlefedettség kiépítése, valamint az **API dokumentációs/teszt oldal (`api-page`, `PR #28`)** beolvasztása, a hardcoded `localhost` hivatkozások környezeti `API_URL`-re cserélése (`248c9c5`, `2110139`) és a hiányzó macska-információk visszaállítása (`5bccbfa`).
- **December 8–12. között (`PR #29` – `PR #33`)** pótlásra került a hiányzó belső API kulcs a TanStack Start közösségi backend rétegében (`c18ce87`, `PR #29`), külön modulokra bontottuk az `api` és a `getacat` funkcionalitást (`c885611`), létrehoztuk a dedikált `checkforcat.ts` AI képelemző modult megnövelt modell-konfidencia küszöbbel (`3b67315`) és bekötöttük a `getacat` képfolyamba is a nem macskát ábrázoló képek kiszűrésére (`e041a0a`), szétválasztottuk az API oldal komponenseit (`b40bcfb`, `PR #30`, `PR #32`), kibővítettük a projekt `README.md` dokumentációját (`639a82f`, `PR #31`, `PR #33`), valamint javítottuk a hibás metódushívást a `registration.ts` fájlban (`3817f8e`).

---

## 2. Fő Komponensek és Moduláris Architektúra

A kódstruktúra átlátható, célorientált modulokból tevődik össze (a felesleges `webcomps` komponensek és hibás régi tesztfájlok eltávolítása, valamint az `api` / `getacat` és az API oldal komponenseinek moduláris szétválasztása után):

| Modul / Komponens | Rendszertechnikai Szerep és Feladat |
| :--- | :--- |
| **Webes Kliens és Deployment Modul (`apps/web`)** | TanStack Start és React 19 alapú webalkalmazás Vite bundlerrel, Tailwind CSS v4 dizájnrendszerrel, egyedi alkalmazás-ikonnal és címmel, valamint Nitro (`nitro/vite`) szerveradapterrel a Vercel telepítéshez. Kezeli a fájlapú útvonalválasztást (`routeTree.gen.ts` – beleértve a visszaintegrált `/auth`, az `api-page` és a szétválasztott `getacat` útvonalakat), a szerveroldali műveleteket (`createServerFn` – beleértve a TanStack Start közösségi backend belső API kulcsát, `c18ce87`), a környezeti változó alapú backend elérést (`env.API_URL`) és a kliensoldali gyorsítótárazást (TanStack Query). |
| **Gyökérkomponens és Keretrendszer (`__root.tsx`)** | A `RootDocument` héjkomponens, amely biztosítja az oldal témainicializálását (`THEME_INIT_SCRIPT`), a `QueryClientProvider` környezetet (felesleges QueryClient példányok eltávolításával a profiloldalról – `4d9770d`), a globális fejléc/lábléc keretet, a 404 és hibaoldal határokat, valamint a hibakezelővel védett hálózati lekérdezéseket. |
| **API Szerver, CORS Middleware és Védett Végpontok (`apps/api`)** | Hono keretrendszerre épülő backend szolgáltatás (3001-es port), kiszervezett CORS middleware-rel (`corsMiddleware` – `PATCH` metódus támogatásával és a duplikált `POST` bejegyzés eltávolításával, `42e5152`), környezeti változókba (`.env`) kiszervezett titkos kulcsokkal (`JWT_SECRET`, `INTERNAL_API_KEY`), `internalOnly` middleware védelemmel, egységesített JSON válaszformátummal, Rate Limiter védelemmel, valamint a macskakép-, fajtaadatlap- (visszaállított macskainformációkkal és üres adatbázis-kezeléssel a `get-all-properties` útvonalon), hitelesítési (`/me`, `/logout`, profil módosítás/törlés) és közösségi poszt végpontokkal. |
| **Különválasztott API Oldal és GetACat Modul (`api-page` & `getacat`)** | A `PR #28`, `PR #30` és `PR #32` keretében felépített és modulárisan szétválasztott alrendszerek: az `api` dokumentációs/teszt nézet és a `getacat` képlekérő nézet önálló modulokba szervezve (`c885611`), egymástól független, újrahasználható komponensekre bontva (`b40bcfb`), környezeti `API_URL` konfigurációval. |
| **Megosztott Típusok és Zod Sémák (`packages/shared-types`)** | Zod sémavalidációra épülő közös csomag (`@Meowzeum/shared-types`), amely az elavult reguláris kifejezések (`regex`) kiváltásával típusbiztos sémákat biztosít, beleértve a regisztrációs nevek szóköz-vágását (`trim`) és a kizárólag szóközökből álló nevek elutasítását (`ad46176`), valamint a közös JWT, felhasználói profil és közösségi poszt típusokat. |
| **Hitelesítési Modul és Szerverlogika (`components/auth` & `/pages/auth`)** | Külön komponensekre bontott (`LoginComponents`, `RegistrationComponent`, `CommonInterfaces`) kétoszlopos bejelentkezési és regisztrációs felület, Zod bemeneti validációval, elírásmentesített és helyes metódushívással javított server function hívásokkal (`userLogin`, `registration.ts` – `3817f8e`), védett `/auth` útvonalakkal és teljes frontend-backend összeköttetéssel. |
| **JWT Süti, Profilkezelés, Fióktörlés és E-mail Modul (`user-profile-manage`)** | JWT token generálást, automatikus token-frissítést (*token auto update*), kijelentkezési folyamatot (`logout`), aktuális felhasználó lekérdezést (`/me` és `current user` server function), felhasználói profilkezelést (profiladatok módosítása `PATCH` kéréssel, alapértelmezett avatar és felhasználói ikon), végleges fióktörlést (`delete account` – kaszkádolt rekordtörléssel és a token süti azonnali lejáratásával, `4e06596`), valamint az élesített és hívásonként pontos időbélyeget számító e-mail küldési logikát (`a64ca07`, `d2524d5`) megvalósító modul. |
| **Közösségi Modul (`Community Page & Post Listing`)** | Teljeskörűen integrált közösségi felület (`community_page`), a TanStack Start közösségi backendjében pótolt `INTERNAL_API_KEY` hitelesítéssel (`c18ce87`), amely lehetővé teszi macskás bejegyzések (`cat_posts`) létrehozását, listázását (*post listing*), megtekintését és kedvelését (`cat_post_likes`) a Turso adatbázisban. |
| **TanStack AI Képelemző és Validáló Alrendszer (`checkforcat.ts`)** | A TanStack AI keretrendszerre épülő intelligens képfeldolgozó réteg, amelynek központi logikája a dedikált `checkforcat.ts` modulba került kiszervezésre emelt modell-konfidencia küszöbbel (`3b67315`). Valós időben elemzi mind a közösségi felületre feltöltött képek URL-jét, mind a `getacat` végpontról érkező képeket (`e041a0a`), kiszűrve minden olyan felvételt, amelyen nem macska szerepel. |
| **Interaktív Kurzor-követő Kabala (`catEye.tsx`)** | A `CursorWatchingCat` vektoros SVG komponens, amely valós idejű egérmozgás-figyeléssel (`mousemove`) számítja ki a pupillák elmozdulását és a 3D parallax fejbillentést. |
| **Nyitóoldal, Üdvözlőoldal, Fejléc és Lábléc (`FooterHeader`)** | Letisztított nyitóoldal, dedikált üdvözlőoldal (`welcomepage`), továbbfejlesztett integrációjú ragadós fejléc (`Header.tsx` – `af4795b`) valódi navigációs gombokkal, visszaállított *About* gombbal (`d3ce493`), profil- és felhasználói ikonnal, valamint 4 oszlopos lábléc saját ikonnal és letisztított navigációs pontokkal (`019a95a`). |
| **Egyedi Hibakezelő Modul (`components/Error & Fetch Error Handling`)** | A 404-es `NotFoundPage` és `GlobalErrorPage` komponensek kontrasztos színezéssel, kiegészítve a kliensoldali `fetch` hívások hibakezelésével és a `?triggerError=true` diagnosztikai eszközzel. |

---

## 3. Alkalmazott Technológiák, Keretrendszerek és TanStack AI

- **Frontend Keretrendszer:** React 19, TanStack Start, TanStack Router, TanStack Query és Vite
- **Mesterséges Intelligencia Integráció:** **TanStack AI (`@tanstack/ai`)** – egységes, típusbiztos AI absztrakciós és strukturált kimenet-validáló réteg (`checkforcat.ts`), emelt konfidencia-szinttel mind a közösségi posztok, mind a `getacat` képlekérdezések szűréséhez
- **Backend, Hitelesítés és Validáció:** Hono API framework, JWT süti alapú hitelesítés (`JWT_SECRET` környezeti változóval, automatikus frissítéssel és fióktörléskori lejáratással), `internalOnly` middleware védelem (`INTERNAL_API_KEY` a Hono és a TanStack Start közösségi backend között), Zod sémavalidáció (szóköz-vágással és regex kiváltásával), `hono-rate-limiter` és Bun runtime
- **Adatbázis és Perzisztencia:** **Turso (`libSQL` / SQLite)** felhőalapú relációs adatbázis – idegen kulcsos (`FOREIGN KEY ... ON DELETE CASCADE`) integritással
- **Formázás, Stílusok és Deployment:** Tailwind CSS v4, egyedi krém-borostyán témarendszer, környezeti változó alapú konfiguráció (`env.API_URL` – hardcoded `localhost` és titkos kulcsok nélkül), Nitro (`nitro/vite`) Vercel adapter
- **Dokumentáció, Tesztelés és CI/CD:** Részletes projekt `README.md` (`639a82f`, `PR #31`, `PR #33`), Vitest, `jsdom` és Testing Library alapú komponens-, server function- és API egységtesztek, Cypress E2E tesztek, GitHub repository és GitHub Actions CI

### 3.1. A TanStack AI Alrendszer Részletes Szakmai és Architektúrális Felépítése

A Meowzeum közösségi funkcióinak (*Community Page*) és a külső forrásokból dolgozó képlekérő (`getacat`) modulnak a megbízható működéséhez kritikus rendszertechnikai követelménnyé vált, hogy mind a felhasználók által beküldött kép URL-ek (`image_url`), mind a külső API-kból (Imgur / TheCatAPI) betöltött fotók tartalmi szempontból ellenőrzöttek legyenek, és kizárólag valódi macskákat ábrázoló felvételek jelenjenek meg a felhasználók számára. Ennek megvalósítására a fejlesztőcsapat a TanStack ökoszisztémába natívan illeszkedő **TanStack AI** keretrendszert integrálta (`commit ec5ff90`), majd továbbfejlesztette a dedikált `checkforcat.ts` modullal és megnövelt konfidencia-küszöbbel (`commit 3b67315` és `commit e041a0a`).

A TanStack AI integráció legfontosabb architektúrális és szoftvertechnológiai pillérei a következők:

1. **Egységes, Szolgáltató-független AI Absztrakciós Réteg (*Provider-Agnostic Adapter Pattern*):**
   A TanStack AI egységes TypeScript interfészt biztosít a multimodális (képelemző / *Vision*) nyelvi modellek eléréséhez. A képelemzéshez szükséges logika, típusok és konfigurációk a különálló `checkforcat.ts` modulba kerültek kiszervezésre (`3b67315`), így mind a közösségi posztoló folyamat, mind a `getacat` képszűrő ugyanazt az újrahasználható AI szolgáltatást hívja meg. Az API kulcsok és modellkonfigurációk kizárólag szerveroldali környezeti változókból (`.env`) töltődnek be.
2. **Kettős Multimodális Kép-URL Elemzés és Pontosságnövelés (*Vision Inference Pipeline*):**
   - **Közösségi posztok validálása:** Amikor a felhasználó új bejegyzést küld be egy kép URL-jével, a backend még az adatbázis-tranzakció előtt meghívja a `checkforcat.ts` elemzőt.
   - **Külső `getacat` képek előszűrése (`e041a0a`):** Mivel a külső képforrásokból időnként nem macskát ábrázoló (pl. embereket ábrázoló) felvételek is érkeztek, a `getacat` által lekért képek is átesnek a `checkforcat.ts` AI ellenőrzésen, mielőtt a felületen megjelennek.
   - **Megnövelt modell-konfidencia küszöb (`3b67315`):** A téves pozitív találatok minimalizálása érdekében a rendszer megemelte a modell által elvárt bizonyossági szintet (*confidence threshold*), így csak magas bizonyossággal azonosított macskaképek jutnak át a szűrőn.
3. **Zod Sémával Kényszerített Strukturált Kimenet (*Structured Outputs & Type Safety*):**
   A TanStack AI a `@Meowzeum/shared-types` csomagban definiált Zod sémákkal együttműködve strukturált JSON objektumot kényszerít ki a modellből (`{ isCat: boolean, confidence: number, reason?: string }`), kiküszöbölve a kézi szövegelemzést és garantálva a fordítási és futásidejű típusbiztonságot.
4. **Hibatűrés, JSON Válaszkezelés és Biztonsági Védelem:**
   Amennyiben a `checkforcat.ts` elemzés alapján a megadott URL nem éri el az elvárt konfidencia-szintet vagy nem macskát ábrázol (`isCat === false`), a szerver megszakítja a műveletet, és strukturált JSON hibaüzenetet küld vissza a kliensnek (`58f1ec8`). A belső végpontok védelmét a Hono Rate Limiter és az `internalOnly` middleware (`INTERNAL_API_KEY`, amely a TanStack Start közösségi backendjében is pótlásra került a `c18ce87` commitban) biztosítja.

---

## 4. Adatbázis és Rendszerarchitektúra

A projekt fejlődése során a rendszer az egyszerű, fájlalapú és memóriabeli adattárolásról (`cats.json` és az ideiglenes `db.ts` modul – eltávolítva a `966fbcc` commitban) egy teljes értékű, felhőalapú relációs adatbázisra, a **Turso (`libSQL` / SQLite)** adatbázis-kezelőre állt át (`commit 44e8b13: chore: switched to turso connection`). A Turso alacsony késleltetésű HTTP/WebSocket alapú SQLite kapcsolatot nyújt, amely kiválóan illeszkedik a szerver nélküli (*serverless* / Vercel Nitro) és edge környezetekhez.

A backend a 3001-es porton szolgálja ki mind a külső macskakép-kereső végpontokat (`catImageFinder.ts` – Imgur API, `catImageFinder2.ts` – TheCatAPI, max. 66 kép, a `checkforcat.ts` AI szűrővel kiegészítve) és a fajta-lekérdező útvonalakat (`get-all-properties`, `get-a-cat-info` – visszaállított macska-információkkal és üres adatbázis-kezeléssel), mind pedig a Turso adatbázisra épülő felhasználói hitelesítési, profilkezelési és közösségi posztoló műveleteket. A frontend a 3000-es porton fut, környezeti változókból olvasott `API_URL` címen (`localhost` hivatkozásoktól megtisztítva), `fetch` hibakezeléssel és TanStack Server Function hívásokon keresztül kommunikál a szerverrel.

### 4.1. Relációs Adatbázis-séma és Entitás-kapcsolat Diagram (ERD)

A Turso adatbázis három fő relációs táblából épül fel: `users` (regisztrált felhasználók), `cat_posts` (közösségi macskás bejegyzések) és `cat_post_likes` (bejegyzésekhez tartozó kedvelések kapcsolótáblája).

```
+---------------------------+       +---------------------------+       +---------------------------+
|           users           |       |         cat_posts         |       |      cat_post_likes      |
+---------------------------+       +---------------------------+       +---------------------------+
| PK  id (INTEGER)          |--1:N--| PK  id (INTEGER)          |--1:N--| PK,FK post_id (INTEGER)   |
|     firstName (TEXT)      |       | FK  author_id (INTEGER)   |       | PK,FK visitor_id (INTEGER)|
|     lastName (TEXT)       |       |     image_url (TEXT)      |       |     created_at (TEXT)     |
| UQ  email (TEXT)          |       |     caption (TEXT)        |       +---------------------------+
|     password_hash (TEXT)  |       |     created_at (TEXT)     |                     |
|     created_at (TEXT)     |       +---------------------------+                     |
|     picture (BINARY)      |                                                         |
+---------------------------+--------------------------1:N----------------------------+
```
*(1. ábra: A Meowzeum Turso adatbázis Entitás-kapcsolat diagramja – `users`, `cat_posts`, `cat_post_likes`)*

- **Kapcsolati számosságok (Kardinalitás):** Egy felhasználó (`users`) tetszőleges számú közösségi bejegyzést (`cat_posts`) hozhat létre (`1:N` kapcsolat a `users.id -> cat_posts.author_id` idegen kulcson keresztül). Emellett egy felhasználó több bejegyzést is kedvelhet, és egy bejegyzést több felhasználó is kedvelhet: ezt a több-a-többhöz (`N:M`) kapcsolatot a `cat_post_likes` kapcsolótábla bontja fel két `1:N` kapcsolatra (`post_id` és `visitor_id` hivatkozásokkal).
- **Referenciális integritás és kaszkádolt törlés (`ON DELETE CASCADE`):** Minden idegen kulcsos kapcsolat `ON DELETE CASCADE` szabállyal lett definiálva. Ez közvetlenül támogatja a felhasználói fióktörlés (`delete account` – `commit bd8a44a`, `PR #22`) funkciót: ha egy felhasználó törli a profilját a `users` táblából, az adatbázis-motor automatikusan és konzisztensen törli az összes általa létrehozott bejegyzést (`cat_posts`) és az összes általa leadott kedvelést (`cat_post_likes`) is, miközben a szerver lejáratja a felhasználó munkamenet-sütijét (`4e06596`).

### 4.2. Az Adatbázis Táblák Részletes Szerkezeti Specifikációja

#### 1) `users` tábla — Felhasználói fiókok és hitelesítési adatok
A tábla a regisztrált felhasználók törzsadatait, egyedi e-mail címét, titkosított jelszó-lenyomatát és profilképét tárolja:

| Oszlopnév | Adattípus és Megszorítások | Szerepkör és Működés |
| :--- | :--- | :--- |
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | Automatikusan növekvő egyedi elsődleges kulcs minden felhasználó azonosításához. |
| `firstName` | `TEXT NOT NULL` | A felhasználó keresztneve kötelező szöveges mezőként (szóköz-vágással validálva). |
| `lastName` | `TEXT NOT NULL` | A felhasználó vezetékneve kötelező szöveges mezőként (szóköz-vágással validálva). |
| `email` | `TEXT UNIQUE NOT NULL` | Egyedi e-mail cím, amelyre az adatbázis `UNIQUE` megszorítást alkalmaz a duplikált regisztrációk megakadályozására. |
| `password_hash` | `TEXT NOT NULL` | Kriptográfiailag hashelt jelszó (nyílt szövegű jelszó sosem kerül tárolásra). |
| `created_at` | `TEXT NOT NULL DEFAULT CURRENT_DATE` | A regisztráció dátuma automatikus alapértelmezett aktuális dátum értékkel. |
| `picture` | `BINARY NOT NULL` | A felhasználó profilképének / avatarjának bináris adatmezője. |

#### 2) `cat_posts` tábla — Közösségi macskás bejegyzések
A tábla a közösségi oldalon (*Community Page*) megjelenő macskás posztokat, a TanStack AI (`checkforcat.ts`) által ellenőrzött kép URL-eket és a leírásokat tárolja:

| Oszlopnév | Adattípus és Megszorítások | Szerepkör és Működés |
| :--- | :--- | :--- |
| `id` | `INTEGER PRIMARY KEY AUTOINCREMENT` | A bejegyzés egyedi, automatikusan növekvő elsődleges kulcsa. |
| `author_id` | `INTEGER NOT NULL` (`FK -> users(id) ON DELETE CASCADE`) | A posztot létrehozó felhasználó azonosítója (`fk_cat_posts_author_id_users_id_fk`). |
| `image_url` | `TEXT NOT NULL` | A macskát ábrázoló kép URL-címe (mentés előtt a `checkforcat.ts` AI képelemzője validálja). |
| `caption` | `TEXT NOT NULL DEFAULT ''` | A bejegyzéshez tartozó szöveges leírás, alapértelmezett üres karakterlánccal. |
| `created_at` | `TEXT NOT NULL DEFAULT CURRENT_DATE` | A bejegyzés létrehozásának dátuma. |

#### 3) `cat_post_likes` tábla — Kedvelések kapcsolótáblája
A tábla a felhasználók által a bejegyzésekre leadott kedveléseket (*like*-okat) tartja nyilván összetett elsődleges kulcs és kettős idegen kulcs védelem mellett:

| Oszlopnév | Adattípus és Megszorítások | Szerepkör és Működés |
| :--- | :--- | :--- |
| `post_id` | `INTEGER` (`FK -> cat_posts(id) ON DELETE CASCADE`) | A kedvelt bejegyzés azonosítója (`fk_cat_post_likes_post_id_cat_posts_id_fk`). |
| `visitor_id` | `INTEGER` (`FK -> users(id) ON DELETE CASCADE`) | A kedvelő felhasználó azonosítója (`fk_cat_post_likes_visitor_id_users_id_fk`). |
| `created_at` | `TEXT NOT NULL DEFAULT CURRENT_DATE` | A kedvelés rögzítésének időpontja. |
| *Megszorítás* | `PRIMARY KEY (post_id, visitor_id)` (`cat_post_likes_pk`) | Adatbázis-szinten garantálja, hogy egy felhasználó egy adott bejegyzést legfeljebb egyszer kedvelhessen. |

## 5. Rendszerarchitektúra és Komponens-diagram

<p align="center">
    <img src="./6gDav-Meowzeum-diagram.png" alt="Meowzeum Logo" >
</p>