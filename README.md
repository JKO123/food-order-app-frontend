# QuickBite — Online Food Ordering App (Frontend)

A local-development frontend for a food ordering app: login, browsable menu
with categories/search, wishlist, live cart, and checkout — built with plain
HTML, CSS and JavaScript (no framework, no build step).

## 1. Git repository

You already created `food-order-app-frontend` on GitHub with a `main` branch.
To get this code into it:

```bash
cd food-order-app-frontend        # your local clone
# copy these files into this folder, then:
git add .
git commit -m "Initial frontend: login, menu browsing, cart, checkout"
git push origin main
```

Suggested ongoing workflow:
- `main` — always deployable
- feature branches — `feature/wishlist`, `feature/checkout-validation`, etc.
- open a PR into `main` for each feature, then merge

## 2. Run it locally

Browsers block `fetch()` against local files opened directly (`file://`),
so serve the folder over HTTP:

```bash
# Python 3
python3 -m http.server 8000

# or Node
npx serve .
```

Then open **http://localhost:8000/login.html**.

Log in with any valid-looking email and a password of 6+ characters — the
login is simulated client-side (see step 5 below) since there's no backend
yet.

## 3. Structure

```
food-order-app-frontend/
├── index.html          # redirects to login.html
├── login.html           # Step 2/3: HTML + CSS for auth screen
├── menu.html             # Step 2/3: HTML + CSS for the app shell
├── css/styles.css       # Step 3: design tokens, layout, responsiveness
├── js/auth.js            # Step 4/5: login validation + simulated AJAX
├── js/app.js              # Step 4/5: menu rendering, cart, wishlist, checkout
└── data/menu.json          # mock menu data, loaded via fetch()
```

## 4. Where each step lives

1. **HTML structure** — `login.html`, `menu.html`: semantic layout for the
   header, sidebar nav, menu grid, cart drawer, and checkout modal.
2. **CSS styling** — `css/styles.css`: a small design-token system (colors,
   type, spacing) plus a mobile-first responsive layout (sidebar collapses
   to a horizontal scroller under 980px, header wraps under 560px).
3. **JavaScript interactivity** — `js/app.js` and `js/auth.js`:
   - category tabs + live search filtering
   - wishlist heart toggling
   - real-time cart quantity/total updates
   - login and checkout form validation with inline error messages
4. **AJAX-style calls** — no full page reloads anywhere:
   - `fetch('data/menu.json')` loads menu items asynchronously on page load
   - login and order submission use `Promise`-based simulated requests
     (`fakeLoginRequest`, `fakeSubmitOrder`) that mirror the shape of a real
     `fetch()` call

## 5. Connecting a real backend later

The simulated calls are intentionally written to match `fetch()`'s shape,
so swapping them out is a small change. In `js/auth.js` and `js/app.js`,
each simulated function has a commented-out real `fetch()` example directly
above its usage — replace the simulated call with that, pointing at your
actual API (e.g. `POST /api/login`, `POST /api/orders`, `GET /api/menu`).
