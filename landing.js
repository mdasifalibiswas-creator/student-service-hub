/* ============================================================
   Landing Page Logic
   1. Load services from Firestore ("services" collection) so the
      admin panel can add/edit/remove them without touching code.
      Falls back to DEFAULT_SERVICES if Firestore isn't reachable
      yet or the collection is empty — so the page never looks broken.
   2. Render service cards + a "Book on WhatsApp" flow:
      click Book → quick modal form → save a lightweight lead to
      Firestore (best-effort) → open WhatsApp with a pre-filled message.
   ============================================================ */

import { db, collection, getDocs, addDoc, serverTimestamp, orderBy, query } from "./firebase-config.js";
import { WHATSAPP_NUMBER, buildWhatsAppLink } from "./site-config.js";

const DEFAULT_SERVICES = [
  { name: "Assignment Formatting & Writing Assistance", icon: "fa-file-lines", price: "150", unit: "per page", description: "Clean, department-ready formatting — margins, headings, citations, spacing." },
  { name: "Practical Notebook Writing", icon: "fa-book", price: "200", unit: "per notebook", description: "Neat, well-organized notebook write-ups from your lab data." },
  { name: "PowerPoint (PPT) Design", icon: "fa-display", price: "250", unit: "per deck", description: "Presentation decks that look designed, not default." },
  { name: "MS Word Formatting", icon: "fa-file-word", price: "150", unit: "per document", description: "Proper headings, TOC, page numbers, consistent typography." },
  { name: "PDF to Word Conversion", icon: "fa-file-pdf", price: "100", unit: "per file", description: "Accurate conversion that keeps your original layout intact." },
];

let services = [];

document.addEventListener("DOMContentLoaded", async () => {
  await loadServices();
  renderServices();
  setupModal();
  setupFloatingWhatsApp();
});

async function loadServices() {
  try {
    const q = query(collection(db, "services"), orderBy("order", "asc"));
    const snap = await getDocs(q);
    if (!snap.empty) {
      services = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((s) => s.active !== false);
      return;
    }
  } catch (err) {
    console.warn("Couldn't load services from Firestore, using defaults:", err);
  }
  services = DEFAULT_SERVICES;
}

function renderServices() {
  const grid = document.getElementById("services-grid");
  if (!services.length) {
    grid.innerHTML = `<p class="text-inksoft col-span-full text-center">No services published yet — check back soon.</p>`;
    return;
  }
  grid.innerHTML = services.map((s, i) => `
    <div class="card p-7 reveal in-view flex flex-col">
      <div class="w-14 h-14 rounded-2xl grad-bg text-white flex items-center justify-center text-xl">
        <i class="fa-solid ${s.icon || "fa-star"}"></i>
      </div>
      <h3 class="font-display text-lg font-semibold mt-5">${escapeHtml(s.name)}</h3>
      <p class="text-inksoft text-sm mt-2 flex-1">${escapeHtml(s.description || "")}</p>
      <div class="flex items-center justify-between mt-6 pt-5 border-t border-rule">
        <span class="font-mono text-sm"><b class="grad-text text-base">৳${escapeHtml(s.price)}</b> <span class="text-inksoft">${escapeHtml(s.unit || "")}</span></span>
        <button data-book="${i}" class="btn btn-grad !py-2.5 !px-5 text-xs">Book Now</button>
      </div>
    </div>
  `).join("");

  grid.querySelectorAll("[data-book]").forEach((btn) => {
    btn.addEventListener("click", () => openBookingModal(services[Number(btn.dataset.book)]));
  });
}

// ---------- Booking modal ----------
function setupModal() {
  document.getElementById("modal-close").addEventListener("click", closeBookingModal);
  document.getElementById("booking-modal").addEventListener("click", (e) => {
    if (e.target.id === "booking-modal") closeBookingModal();
  });
  document.getElementById("booking-form").addEventListener("submit", handleBookingSubmit);

  // "Book Now" buttons outside the grid (hero, sticky CTA) open the modal with no service preselected
  document.querySelectorAll("[data-open-booking]").forEach((btn) => {
    btn.addEventListener("click", () => openBookingModal(null));
  });
}

function openBookingModal(service) {
  const select = document.getElementById("b-service");
  select.innerHTML = `<option value="">Select a service</option>` +
    services.map((s) => `<option ${service && s.name === service.name ? "selected" : ""}>${escapeHtml(s.name)}</option>`).join("");

  document.getElementById("booking-form").reset();
  if (service) select.value = service.name;

  document.getElementById("booking-modal").classList.remove("hidden");
  document.getElementById("booking-modal").classList.add("flex");
  document.body.style.overflow = "hidden";
}

function closeBookingModal() {
  document.getElementById("booking-modal").classList.add("hidden");
  document.getElementById("booking-modal").classList.remove("flex");
  document.body.style.overflow = "";
}

async function handleBookingSubmit(e) {
  e.preventDefault();
  const btn = document.getElementById("booking-submit");
  const btnText = document.getElementById("booking-submit-text");
  btn.disabled = true;
  btnText.innerHTML = `<span class="spinner"></span>`;

  const lead = {
    name: document.getElementById("b-name").value.trim(),
    phone: document.getElementById("b-phone").value.trim(),
    service: document.getElementById("b-service").value,
    pagesOrSlides: document.getElementById("b-pages").value.trim(),
    deadline: document.getElementById("b-deadline").value,
    notes: document.getElementById("b-notes").value.trim(),
    createdAt: serverTimestamp()
  };

  // Best-effort save so the admin panel has a record — never blocks WhatsApp handoff
  try {
    await addDoc(collection(db, "leads"), lead);
  } catch (err) {
    console.warn("Couldn't save lead to Firestore (continuing to WhatsApp anyway):", err);
  }

  const message = [
    `Hello! I'd like to book a service.`,
    ``,
    `Name: ${lead.name}`,
    `Service: ${lead.service || "Not specified"}`,
    lead.pagesOrSlides ? `Pages/Slides: ${lead.pagesOrSlides}` : null,
    lead.deadline ? `Deadline: ${lead.deadline}` : null,
    lead.notes ? `Notes: ${lead.notes}` : null,
  ].filter(Boolean).join("\n");

  window.open(buildWhatsAppLink(message), "_blank");

  btn.disabled = false;
  btnText.textContent = "Continue on WhatsApp";
  closeBookingModal();
  if (window.showToast) window.showToast("Opening WhatsApp — send the message to confirm your booking!");
}

// ---------- Floating WhatsApp button ----------
function setupFloatingWhatsApp() {
  const fab = document.getElementById("wa-fab");
  if (!fab) return;
  fab.href = buildWhatsAppLink("Hello! I have a question about your services.");
}

function escapeHtml(str) {
  if (str === undefined || str === null) return "";
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
