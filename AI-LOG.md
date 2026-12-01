# Week 3 – Day 11 AI Log

## Exercise 1: Extending the Suite with AI (Unmatched Product Search)

### Prompts Used
> "Here are the existing files from our Playwright repository (`pages/HomePage.ts`, `tests/config.ts`, `playwright.config.ts`, and `tests/search-by-name.spec.ts`). Write a single Playwright test in TypeScript for this case: The shopper opens the Toolshop home page, enters a search term that matches no products—such as 'nonexistentwidget'—and submits the search. The page should display a message indicating no products were found and show zero product cards. It should not keep stale product cards from an earlier search or throw an unhandled error. Reuse existing page objects and config, do not invent files or methods that do not exist, and use web-first assertions."

### Why I Asked That Way
- Supplying `HomePage.ts`, `tests/config.ts`, `playwright.config.ts`, and an existing spec upfront grounded the AI in the repo's real locators (`[data-test="search-query"]`, `[data-test="product-name"]`) and prevented it from inventing non-existent helper files or page object methods.
- Naming all three parts of the behavior (zero product cards, clearing stale results from an earlier search, and zero unhandled runtime errors) forced the test to cover negative and state-transition expectations rather than a happy-path lookup.

### One Thing the AI Raised That I Hadn't Thought Of
- Checking how `HomePage.searchFor()`'s `r.ok()` predicate on `/products/search` behaves on zero-match queries—specifically that if the API returned a `404` instead of `200` with an empty array, `waitForResponse` inside `searchFor()` would time out.

### One Thing the AI Got Wrong or Missed
- The AI imported `BASE` and called `await page.goto(BASE)` instead of reusing `await home.goto()`, guessed `/no products/i` for the empty-state message without inspecting the DOM, and omitted both a prior search to prove stale cards cleared and a `pageerror` listener.

---

## Exercise 2: Reviewing My Own Test

### Prompts Used
> "Review this Playwright test line by line against a 5-point QA checklist (locators, web-first assertions, test isolation, reuse of existing page objects/helpers, and behavioral fidelity). Flag any duplicated navigation/setup, unverified UI copy, or missing edge-case checks."

### Why I Asked That Way
- Framing the review around specific checklist criteria rather than asking "is this good?" forced a concrete audit of duplicate imports, one-shot vs. auto-retrying assertions, and whether the test actually proved stale state disappeared.

### One Thing the AI Raised That I Hadn't Thought Of
- Without seeding a valid search (`pliers`) before the unmatched search (`nonexistentwidget`), `await expect(home.productNames).toHaveCount(0)` could pass on a page that never loaded products in the first place, masking a bug where old product cards fail to clear.

### One Thing the AI Got Wrong or Missed
- Suggested keeping a guessed regex text assertion (`/there are no products found/i`) before verifying the live DOM element, which risked a false failure on wording differences rather than sticking strictly to verified selectors and web-first count assertions.

---

## Exercise 3: Playwright MCP Agent (Exploration & Acceptance Review)

### Prompts Used
> "Use Playwright MCP to explore https://practicesoftwaretesting.com and review the unmatched search test in `tests/home-product-listings.spec.ts` against `pages/HomePage.ts` and the live DOM: 1) Navigate to `/`, search for `'pliers'`, then search for `'nonexistentwidget'`; 2) Confirm `[data-test="product-name"]` drops to `0` and all prior `'pliers'` cards disappear; 3) Inspect the exact empty-results DOM text/element and verify zero console or uncaught `pageerror` events occur."

### Why I Asked That Way
- Instructing Playwright MCP to execute the two-step user journey (`pliers` -> `nonexistentwidget`) in a real browser before evaluating assertions ensured every check was validated against live network and DOM behavior instead of static guesswork.

### One Thing the AI Raised That I Hadn't Thought Of
- Observing the live `/products/search` network response confirmed it returns HTTP `200` with an empty list on zero matches, validating that `HomePage.searchFor()`'s `r.ok()` check works reliably without needing a custom response handler.

### One Thing the AI Got Wrong or Missed
- Initial MCP agent suggestions leaned toward verbose inline selectors and longer manual waits instead of delegating directly to `HomePage.searchFor()` and `HomePage.expectAllResultsContain()`.

---

## Specific Lines and Blocks Reviewed or Changed (and Why)

1. **Navigation block (`import { BASE }` & `await page.goto(BASE)` -> `await home.goto()`):**
   - *Before:*
     ```ts
     import { BASE } from '../tests/config';
     await page.goto(BASE);
     ```
   - *After:*
     ```ts
     await home.goto();
     ```
   - *Why:* `HomePage` already encapsulates `page.goto('/')` using `baseURL` from `playwright.config.ts`. Removing `BASE` eliminated duplicate navigation setup and kept the spec consistent with `tests/search-by-name.spec.ts`.

2. **Stale-state verification block (added prior valid search before unmatched query):**
   - *Added:*
     ```ts
     await home.searchFor('pliers');
     await home.expectAllResultsContain('pliers');

     await home.searchFor('nonexistentwidget');
     await expect(home.productNames).toHaveCount(0);
     ```
   - *Why:* Running a matching search first proves that `toHaveCount(0)` after `nonexistentwidget` actually clears previously rendered product cards rather than passing on an empty initial view.

3. **Runtime error listener & assertion (`page.on('pageerror', ...)`):**
   - *Added:*
     ```ts
     const pageErrors: Error[] = [];
     page.on('pageerror', (err) => pageErrors.push(err));
     // ...
     expect(pageErrors).toEqual([]);
     ```
   - *Why:* Ensures an unmatched search query does not trigger an unhandled client-side exception while rendering an empty result set.

4. **Removed unverified text assertion (`await expect(page.getByText(/no products/i)).toBeVisible()`):**
   - *Why:* Removed guessed UI wording from the first AI draft so the test relies strictly on verified `HomePage` locators (`[data-test="product-name"]`) and auto-retrying `toHaveCount(0)` assertions without brittle text assumptions.