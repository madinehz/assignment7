# Assignment 7 - Online Shop

A small online shop built with React and Vite. It loads products from the DummyJSON API, lets users filter them, see product details, add them to a cart and sign in to view the cart.

## How to run

```bash
npm install
npm run dev
```

## Demo account

- Username: `230408909@st.biruni.edu.tr`
- Password: `demo123456`

## File organization

```
src/
├─ api/
│  ├─ productsApi.js      fetch functions for products (no React)
│  └─ authApi.js          fake login that resolves after 500 ms
├─ hooks/
│  ├─ useFetch.js         loading / error / data with useReducer and AbortController
│  └─ useLocalStorage.js  useState that is saved in localStorage
├─ context/
│  └─ AuthContext.jsx     AuthProvider and useAuth (Context + useReducer)
├─ store/
│  └─ cartStore.js        Zustand cart store, selectors and persistence
├─ components/
│  ├─ Layout.jsx          navbar, footer, Outlet and theme
│  ├─ NavBar.jsx          links, cart count, theme button, login/logout
│  ├─ ProductCard.jsx     one product in the list
│  └─ ProtectedRoute.jsx  redirects to /login when not signed in
├─ pages/
│  ├─ Home.jsx
│  ├─ ProductList.jsx     list with filters stored in the URL
│  ├─ ProductDetail.jsx   one product, read from the route param
│  ├─ Cart.jsx
│  ├─ Login.jsx
│  └─ NotFound.jsx
├─ App.jsx                routes
└─ main.jsx               BrowserRouter and AuthProvider
```

## Reasoning questions

### 1. State choices

- **Signed-in user:** in `AuthContext` with `useReducer`. Many components need it (navbar, login page, protected route) and it changes rarely, so Context is enough.
- **Cart:** in a Zustand store. It changes often and many components read it, so with selectors only the components that really need the new value re-render. It is also saved to localStorage from outside React.
- **Filter values:** in the URL query string (`?q=...&category=...`). This way the filtered view can be shared as a link and it stays the same after a refresh.
- **Product list:** local state inside `ProductList`, loaded with `useFetch`. Only this page needs it. The filtered list and the categories are calculated during render, not stored.
- **Theme:** in `Layout` with `useLocalStorage`. Only the layout and the navbar use it, so it is passed to the navbar as a prop, and it is saved so it survives a reload.

### 2. Context versus store

The user changes only on login and logout, so re-rendering every consumer at that moment is fine. The cart changes every time a product is added or a quantity changes. With Context, every component that uses the context re-renders on each change, because Context has no selectors. With Zustand, a component subscribes to only one value (for example the item count), so the navbar re-renders only when the count changes. If we put the cart in Context, the app would re-render much more than needed. If we put the user in Zustand it would still work, but we would add an external library for something React already handles well.

### 3. Custom hooks

`useFetch` shares the logic: the reducer with loading, error and data, starting the request in an effect, and cancelling it with `AbortController` when the inputs change or the component unmounts. It does not share the state itself. `ProductList` and `ProductDetail` each get their own separate state. It also does not know what to fetch: each component passes its own fetch function and dependency list.

### 4. Route parameters

The `id` from `useParams()` is always a **string**, not a number. This mattered in the "Next product" link: `id + 1` would give `"51"` instead of `6`, so I used `Number(id) + 1`. Passing the string to the API URL was fine.

### 5. Protected routes

`ProtectedRoute` only checks a value in the browser memory. Anyone can open DevTools and change the JavaScript, and there is no real server checking the password. It only improves the user experience. To make it secure, the server must check the credentials, give the user a token or session cookie, and check that token on every request for private data. The server must refuse the data if the token is missing or wrong.

### 6. Deep links

On a plain static file server, reloading `/products/3` returns **404**, because the server looks for a file at that path and there is none. Only `index.html` exists, and routing happens in the browser. It works on the Vite dev server because Vite has a history fallback: for unknown paths it serves `index.html`, then React Router reads the URL and shows the right page. On a real server we must configure the same fallback (rewrite all paths to `index.html`).

## Self-study notes

### Updating one query parameter without losing the others

If I call `setSearchParams({ category: "beauty" })`, the `q` parameter is removed. Instead I pass a function to `setSearchParams`: it copies the current params with `new URLSearchParams(prev)`, changes only one key with `set` (or `delete` when the value is empty), and returns the copy. I also used `{ replace: true }` so typing in the search box does not add a new history entry for every letter.

### Loading store state from localStorage safely

In `cartStore.js`, `loadItems()` reads the saved cart before the store is created. If nothing is saved, it returns an empty array. `JSON.parse` is inside `try/catch` so a broken value does not crash the app, and I check `Array.isArray` in case the saved value is not an array. Saving is done with `useCartStore.subscribe`, outside React, only when `items` changes.

### Light/dark theme

I put a class (`light` or `dark`) on the main wrapper and defined CSS custom properties (`--bg`, `--text`, `--border`, ...) for each class. All other CSS uses `var(...)`, so changing one class changes all the colors.

## Challenges

- `fetch` does not reject on 404 or 500. At first `fetchProduct(999999)` returned an object instead of an error, so I had to check `response.ok` myself.
- In development every request appeared twice in the Network tab, and the first one was cancelled. I learned this is caused by `StrictMode`, which runs effects twice to test the cleanup.
- On Windows I named the folder `Api` instead of `api`. It worked locally because Windows ignores letter case, but it would break on Linux, so I renamed it with `git mv`.
- Understanding when to use Context, a Zustand store, the URL or local state took time, especially making sure derived values (filtered list, cart count, total price) are not stored.