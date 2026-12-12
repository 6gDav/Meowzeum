# 2. FUNKCIONÁLIS SPECIFIKÁCIÓ — MEOWZEUM
**Meowzeum Webalkalmazás Detailed Functional Requirements & Use Cases**

---

## 1. Rendszerfunkciók Részletes Leírása

A **Meowzeum** alkalmazás célja, hogy interaktív, átlátható és hibatűrő macskás közösségi és információs felületet nyújtson. A teljes fejlesztési ciklus (**2026. október 26. – december 6.**) eredményeként a rendszer az alábbi funkcionális egységeket valósítja meg:

- **API Végpontok, CORS Middleware és Képlekérő Szolgáltatás:** A Hono szerver kiszervezett CORS middleware-rel (`corsMiddleware` – `GET`, `POST`, `PATCH`, `DELETE` támogatással), egységesített JSON válaszüzenetekkel, `internalOnly` belső védelemmel és kizárólag környezeti változókból betöltött kulcsokkal (`JWT_SECRET`, `INTERNAL_API_KEY`) biztosítja a macskakép-lekérőt (`/get-a-cat-image` – akár 66 kép), a fajtaadatlap- és tulajdonság-lekérőt (`/get-a-cat-info/:name`, `/get-all-properties` – teljes macskainformációkkal és üres adatbázis-kezeléssel), valamint a hitelesítési és közösségi végpontokat.
- **API Dokumentációs és Tesztelő Oldal (`api-page` – `PR #28`):** Dedikált webes oldal az API végpontok bemutatására és kipróbálására, környezeti változó alapú `API_URL` hivatkozással (eltávolítva a fejlesztői `localhost` címeket).
- **Turso Relációs Adatbázis Perzisztencia:** A rendszer felhőalapú Turso (`libSQL`) adatbázisban tárolja a felhasználói fiókokat (`users`), a közösségi posztokat (`cat_posts`) és a kedveléseket (`cat_post_likes`), teljes referenciális integritással.
- **TanStack AI Képtartalom-ellenőrzés:** A közösségi felületre feltöltött vagy megadott kép URL-eket a TanStack AI modul valós időben ellenőrzi, és csak akkor engedélyezi a poszt mentését, ha a képen valóban macska szerepel.
- **Közösségi Oldal és Bejegyzés-kezelés (*Community Page*):** Bejelentkezett felhasználók macskás képeket és leírásokat (`caption`) tehetnek közzé, böngészhetik a közösségi posztok listáját (*post listing*) és kedvelhetik egymás bejegyzéseit.
- **Zod Típusvalidáció és Védett Hitelesítés (`/auth`):** Kétfüles (*Login / Registration*) hitelesítési felület Zod alapú bemeneti validációval (a keresztnév és vezetéknév szóköz-vágásával és a kizárólag szóközökből álló nevek elutasításával), védett `/auth` útvonalakkal és teljes frontend-backend összeköttetéssel.
- **JWT Süti Munkamenet, Profilkezelés, Fióktörlés és E-mail Értesítések:** A bejelentkezés után HTTP-only JWT süti generálódik automatikus megújítással (*token auto update*), és elérhető a `/me` aktuális felhasználói végpont. A felhasználók megtekinthetik és `PATCH` kéréssel módosíthatják profiladataikat, e-mail értesítéseket kaphatnak (minden híváskor frissen számított időbélyeggel), kijelentkezhetnek (`/logout`), illetve véglegesen törölhetik fiókjukat (*delete account* – az összes saját poszt és like kaszkádolt törlésével és a token süti azonnali érvénytelenítésével).
- **Interaktív Kabala, Nyitóoldal, Fejléc/Lábléc és Hibaoldalak:** Kurzor-követő SVG macska kabala, letisztított nyitóoldal és üdvözlőoldal, valódi gombokkal és *About* hivatkozással ellátott fejléc, letisztított lábléc, valamint `fetch` hibakezeléssel és kontrasztos színezéssel ellátott 404 / Global Error oldalak.

---

## 2. Felhasználói Szerepkörök

- **Látogató (Vendég felhasználó):** Megtekinti a nyitóoldalt, az üdvözlőoldalt, az *About* információkat, az API oldalt (`api-page`) és a kiemelt macskaképeket, böngészi a publikus nézeteket, és eléri a belépési/regisztrációs felületet (`/auth`).
- **Regisztrált / Bejelentkezett Felhasználó:** Zod validációval védett űrlapon regisztrál vagy bejelentkezik, JWT süti alapú munkamenetet kap automatikus frissítéssel, macskás képeket posztol a közösségi oldalra (TanStack AI ellenőrzéssel), kedveli a bejegyzéseket, módosítja profilját, e-mail értesítéseket kap vagy véglegesen törli fiókját.
- **Fejlesztő / Tesztelő:** Vitest (`jsdom` + Testing Library) API, komponens-, server function- és hitelesítési egységtesztekkel, Cypress E2E tesztekkel és a `?triggerError=true` diagnosztikai paraméterrel ellenőrzi a rendszer működését.

---

## 3. Felületi Elemeink és Gombok Használata

| Felületi Elem / Gomb | Részletes Feladat és Működési Leírás |
| :--- | :--- |
| **Meowzeum Fejléc (`Header`)** | Rögzített (*sticky*) felső navigációs sáv továbbfejlesztett integrációval, alkalmazás-ikonnal és címmel, valódi navigációs gombokkal (beleértve a visszaállított *About* gombot), hitelesítési gombokkal (`Log in` / `Sign up`), valamint bejelentkezés után megjelenő profil-navigációval és felhasználói ikonnal. |
| **Nyitóoldal és Üdvözlőoldal (`Home` & `Welcomepage`)** | Letisztított nyitóoldal (duplikált belső navbar eltávolítva, optimalizált címmérettel) és dedikált üdvözlőoldal (`welcomepage`), közvetlen belépési és regisztrációs műveletekkel. |
| **API Oldal (`api-page`)** | A `PR #28` keretében integrált felület az alkalmazás API végpontjainak eléréséhez és teszteléséhez, környezeti változó alapú `API_URL` beállítással. |
| **Kiemelt Macskakép Kártya (`GetFeaturedCat`)** | Aszinkron módon lekéri a macskaképeket a `/get-a-cat-image` végpontról `fetch` hibakezeléssel, és véletlenszerűen megjelenít egy fotót `Featured` jelvénnyel. |
| **Közösségi Oldal (`Community Page` & `Post Listing`)** | A bejelentkezett felhasználók közösségi hírfolyama, ahol új macskás poszt (kép URL + leírás) beküldhető TanStack AI ellenőrzéssel, a meglévő posztok listázhatók, és a kedvelés (`Like`) gombbal értékelhetők. |
| **Hitelesítési Fülváltó és Űrlapok (`/auth`)** | Zod validációval ellátott Bejelentkezési (`LoginComponents`) és Regisztrációs (`RegistrationComponent`) űrlapok (szóköz-vágással a névmezőkön), `Show`/`Hide` jelszókapcsolókkal, kurzor-követő SVG macska kabalával és védett végpont-hívásokkal. |
| **Felhasználói Profil, Fióktörlés és Kijelentkezés** | Profilkezelő felület (`Profile`) felhasználói ikonnal és avatarral, profiladatok módosításával (`PATCH`), a JWT munkamenetet lezáró `Logout` gombbal és a fiókot/rekordokat véglegesen törlő, sütit lejárató `Delete Account` művelettel. |
| **Globális Lábléc (`Footer`)** | 4 oszlopos információs lábléc saját ikonnal, letisztított navigációs pontokkal (felesleges navigációs elem eltávolítva), technológiai stackkel és MIT licenccel. |
| **404 és Global Error Oldalak** | Továbbfejlesztett kontrasztos színezéssel ellátott `404 - Page Not Found` és `Ops... Error occured` hibaoldalak. |