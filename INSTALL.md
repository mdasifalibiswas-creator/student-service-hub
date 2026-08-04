# Installation Guide

No build tools, no Storage/Blaze plan, no EmailJS needed. Just Firebase
Authentication + Firestore (both free), plus your WhatsApp number.

## 1. Run the site locally

Any static file server works, since `type="module"` scripts need one:

```bash
# Python
python3 -m http.server 5500

# Node
npx http-server -p 5500
```

Then visit `http://localhost:5500`.

## 2. Firebase project

1. Go to <https://console.firebase.google.com> → create a project
2. Click the **Web (`</>`)** icon to register a web app
3. Copy the `firebaseConfig` object shown
4. Paste it into `assets/js/firebase-config.js`, replacing the whole
   placeholder block (see comments in that file)

## 3. Enable Authentication (for the Admin panel)

1. **Build → Authentication → Get started**
2. Enable the **Email/Password** provider
3. **Users** tab → **Add user** → this email/password is what you'll use
   to sign in at `admin/login.html` (it does not need to be a real inbox)

## 4. Enable Firestore (for Services + Leads)

1. **Build → Firestore Database → Create database** → Production mode
2. Once created, open the **Rules** tab, delete the default rules, and
   paste in the contents of `firestore.rules` from this project → **Publish**

That's it — no Storage step needed.

## 5. Set your WhatsApp number and contact details

Open `assets/js/site-config.js` and edit:

```js
export const WHATSAPP_NUMBER = "8801XXXXXXXXX"; // your number, country code, no "+"
export const SUPPORT_EMAIL = "your-email@example.com";
export const FACEBOOK_URL = "https://facebook.com/your-page";
```

## 6. Add your services

You have two options:

**Option A — through the Admin panel (recommended):**
Sign in at `admin/login.html` → Services tab → **Add Service** for each one
(name, price, unit, description, icon). They appear on the site instantly.

**Option B — edit the fallback list in code:**
`assets/js/landing.js` has a `DEFAULT_SERVICES` array shown automatically
if Firestore has no services yet — useful as a starting point, but the
Admin panel is the easier way to manage things long-term.

## 7. Test the flow

1. Open `index.html`, click **Book Now** on a service
2. Fill the form and submit — it should open WhatsApp with a pre-filled message
3. Sign in at `admin/login.html` → **Leads** tab → confirm the booking appears
4. Try adding/editing a service in the **Services** tab and refresh `index.html`
   to see it update

You're ready to deploy — see **[DEPLOY.md](DEPLOY.md)**.
