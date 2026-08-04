# Student Service Hub

A single-page, mobile-first booking site for student academic services
(assignment formatting, notebook writing, PPT design, Word formatting, PDF
conversion). Customers land on the page, tap "Book Now" on a service, fill a
short form, and it hands off straight to **WhatsApp** with everything
pre-filled — no accounts, no order tracking system, just a fast chat.

> **Academic integrity notice:** Student Service Hub provides formatting,
> writing-assistance, and design support for academic materials students
> have already produced. It does **not** offer, encourage, or facilitate
> plagiarism, cheating, or completing exams/graded assessments on a
> student's behalf.

---

## ✨ How it works

1. Customer clicks your Facebook/Instagram link → lands on `index.html`
2. A green→pink gradient landing page shows your services as cards
3. Customer taps **Book Now** → a quick modal (name, phone, service, deadline, notes)
4. On submit: the lead is saved to Firestore (for your records) and **WhatsApp opens** with a pre-filled message
5. Customer taps Send — you get the message and continue the conversation directly

## 🛠 Tech Stack

| Layer      | Choice                                          |
|------------|---------------------------------------------------|
| Markup/CSS | HTML5 + Tailwind CSS (CDN, no build step)         |
| Logic      | Vanilla JavaScript (ES Modules)                   |
| Backend    | Firebase Authentication + Firestore (no Storage needed — no Blaze plan / card required) |
| Icons      | Font Awesome 6                                    |
| Export     | SheetJS (xlsx) for exporting leads in the admin panel |

## 📁 Project Structure

```
student-service-hub/
├── index.html                # The single public landing page
├── admin/
│   ├── login.html            # Admin login
│   └── dashboard.html        # Admin panel: manage Services + view Leads
├── assets/
│   ├── css/style.css         # "Fresh Signal" design system (green/pink/black/white)
│   ├── js/
│   │   ├── firebase-config.js   # Firebase init (paste your config here)
│   │   ├── site-config.js       # WhatsApp number, email, Facebook link
│   │   ├── main.js               # Shared UI: theme, mobile menu, reveal, toasts
│   │   ├── landing.js            # Loads services from Firestore, booking modal → WhatsApp
│   │   └── admin.js              # Admin: Services CRUD + Leads viewer/export
├── firebase.json             # Firebase Hosting config
├── firestore.rules           # Firestore security rules
├── INSTALL.md                 # Step-by-step setup guide
├── DEPLOY.md                  # GitHub Pages / Firebase Hosting deployment guide
└── README.md                  # This file
```

## 🚀 Quick Start

1. Read **[INSTALL.md](INSTALL.md)** — Firebase setup + your WhatsApp number.
2. Open `index.html` in a browser (or serve the folder with any static server).
3. Read **[DEPLOY.md](DEPLOY.md)** to publish on GitHub Pages or Firebase Hosting.

## 🎛 Admin Panel

Sign in at `admin/login.html` with the admin user you create in Firebase
Authentication. From `admin/dashboard.html` you can:

- **Services tab:** Add, edit, hide, or delete services — name, price, unit
  (e.g. "per page"), description, icon, and display order. Changes appear
  on the live site instantly (no code changes, no redeploy).
- **Leads tab:** See every booking request submitted through the site,
  search by name/phone/service, jump straight into a WhatsApp chat with
  that customer, delete old leads, or export everything to Excel.

## 🔒 Why no Firebase Storage?

Customers send their PDF/DOCX/image files directly in the WhatsApp chat
after booking — this avoids needing Firebase Storage, which requires
upgrading to the Blaze (pay-as-you-go) plan and a card on file. Firestore
and Authentication stay on the free Spark plan.

## 🧩 Designed for Future Features

- **Payments** — add a payment step to the booking modal once you're ready
- **Multiple Admins** — see the commented example in `firestore.rules`
- **Order tracking / status page** — reintroduce a `leads` status field + a tracking page if your volume grows
- **File uploads on-site** — enable Firebase Storage (Blaze plan) later and restore an upload step in the booking modal

## 📄 License

This starter project is provided as-is for you to customize and deploy for
your own student service business.
