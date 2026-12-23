# TechStuff Auth UI/UX Test Report

**Date:** 21 December 2026  
**Scope:** Site-wide sign-in and sign-up experience at `/auth?mode=login` and `/auth?mode=register`  
**Method:** Playwright browser automation against a normal production build, with Neon/Better Auth endpoints mocked so no external accounts or services were used.  
**Result:** **43 / 43 checks passed** after the fixes below.

## What was tested

- Sign-in and sign-up page structure, labels, headings, and primary actions
- Native validation on empty sign-in
- Failed sign-in error message, contrast, and button recovery
- Successful sign-in with `next` routing
- Sign-up fields, password guidance, and primary action
- Password mismatch handling before any network request
- Password visibility toggle on both password fields
- Successful sign-up with `next` routing
- Duplicate-email error handling
- Mode switching between sign in / create account, URL sync, and stale error clearing
- Mobile layout at 390 × 844: horizontal overflow and tap-target sizes
- Keyboard reachability and active-mode semantics

## Issues found and fixed

1. **False authenticated redirect loop**  
   The Neon JWT helper treated the whole Better Auth response object as the token. That made the auth page believe a session existed and bounce between `/auth` and `/account`.  
   **Fix:** `getNeonAccessToken()` now unwraps string/object response shapes and only accepts an actual token string.

2. **Mode tabs had no active-state semantics**  
   The `SIGN IN` / `CREATE ACCOUNT` tabs were styled as active but were not announced as active to assistive technology.  
   **Fix:** Added `aria-pressed` to both tabs.

3. **Small mobile tap target**  
   The bottom `Sign in` / `Create one` inline buttons were only 16px tall on mobile.  
   **Fix:** Inline auth actions now have a 44px minimum tap target.

## Verified after fixes

- Both success flows navigate once to the requested destination.
- Errors are announced with `role="alert"` and use readable contrast.
- The password toggle reveals and re-masks both password fields and exposes `aria-pressed`.
- Mode switching updates the URL, heading, fields, and clears stale errors.
- No horizontal overflow at mobile width; all visible controls meet the 44px tap-target check.
- Keyboard focus reaches the auth tabs and email field.
- No runtime JavaScript errors during the tested flows.

## Regression test

The test is saved at `scripts/auth-ui-test.mjs`. It mocks both the local `__auth_mock__` URL and real Neon Auth URLs, so it does not call an external auth service.

```powershell
npm run build
npm run preview -- --host 127.0.0.1 --port 4173
node scripts/auth-ui-test.mjs
```

`npm run build` and `npm run lint` were run after the fixes. Build passes; lint reports only pre-existing warnings elsewhere in the project.
