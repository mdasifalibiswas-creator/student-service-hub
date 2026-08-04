# Deployment Guide

## Option A: Firebase Hosting (recommended)

```bash
npm install -g firebase-tools
firebase login
firebase use --add          # select your Firebase project
firebase deploy              # deploys the site + Firestore rules
```

Your site will be live at `https://YOUR_PROJECT_ID.web.app`.

To deploy only rule changes later: `firebase deploy --only firestore:rules`

## Option B: GitHub Pages

1. Push this project to a GitHub repository
2. **Settings → Pages** → Source: your branch, root folder (`/`)
3. Live at `https://YOUR_USERNAME.github.io/YOUR_REPO/`
4. In Firebase Console: **Authentication → Settings → Authorized domains**
   → add `YOUR_USERNAME.github.io`

No server-side secrets are needed — Firebase and the site work entirely
client-side, so GitHub Pages deploys cleanly with zero configuration changes.

## Post-deploy checklist

- [ ] Firestore rules published (`firestore.rules`)
- [ ] Admin user created in Firebase Authentication
- [ ] `assets/js/site-config.js` has your real WhatsApp number, email, and Facebook link
- [ ] At least one service added via the Admin panel
- [ ] `admin/` pages are excluded from search engines (already set via `<meta name="robots" content="noindex, nofollow">`)
