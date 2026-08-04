/* ============================================================
   Admin Dashboard Logic
   - Guards the page behind Firebase Auth
   - Services tab: live CRUD against Firestore "services" collection
     (this is what the public landing page reads to render cards)
   - Leads tab: live view of "leads" saved when a customer submits
     the booking modal, with search + Excel export
   ============================================================ */

import {
  db, auth, collection, onSnapshot, doc, addDoc, updateDoc, deleteDoc,
  signOut, onAuthStateChanged, query, orderBy
} from "./firebase-config.js";
import { buildWhatsAppLink } from "./site-config.js";

let allServices = [];
let allLeads = [];

// ---------- Auth guard ----------
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }
  document.getElementById("admin-user").textContent = user.email;
  subscribeToServices();
  subscribeToLeads();
});

document.getElementById("logout-btn").addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "login.html";
});

// ---------- Tabs ----------
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.remove("btn-grad");
      b.classList.add("btn-outline");
    });
    btn.classList.remove("btn-outline");
    btn.classList.add("btn-grad");

    document.getElementById("tab-services").classList.add("hidden");
    document.getElementById("tab-leads").classList.add("hidden");
    document.getElementById(`tab-${btn.dataset.tab}`).classList.remove("hidden");
  });
});

/* ================================================================
   SERVICES
   ================================================================ */

function subscribeToServices() {
  const q = query(collection(db, "services"), orderBy("order", "asc"));
  onSnapshot(
    q,
    (snap) => {
      allServices = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      document.getElementById("services-loading").classList.add("hidden");
      renderServices();
    },
    (err) => {
      console.error("Services subscription failed:", err);
      document.getElementById("services-loading").innerHTML =
        `<p class="text-red-500 text-sm">Couldn't load services. Check your Firestore configuration.</p>`;
    }
  );
}

function renderServices() {
  const list = document.getElementById("services-list");
  const empty = document.getElementById("services-empty");

  if (!allServices.length) {
    list.innerHTML = "";
    empty.classList.remove("hidden");
    return;
  }
  empty.classList.add("hidden");

  list.innerHTML = allServices.map((s) => `
    <div class="card p-6 flex flex-col">
      <div class="flex items-start justify-between">
        <div class="w-11 h-11 rounded-xl grad-bg text-white flex items-center justify-center text-lg">
          <i class="fa-solid ${s.icon || "fa-star"}"></i>
        </div>
        ${s.active === false ? `<span class="badge badge-cancelled">Hidden</span>` : `<span class="badge badge-completed">Live</span>`}
      </div>
      <h3 class="font-display font-semibold mt-4">${escapeHtml(s.name)}</h3>
      <p class="text-inksoft text-xs mt-1 flex-1">${escapeHtml(s.description || "")}</p>
      <p class="font-mono text-sm mt-3">৳${escapeHtml(s.price)} <span class="text-inksoft text-xs">${escapeHtml(s.unit || "")}</span></p>
      <div class="flex gap-2 mt-4 pt-4 border-t border-rule">
        <button data-edit="${s.id}" class="btn btn-outline !py-2 flex-1 text-xs"><i class="fa-solid fa-pen"></i> Edit</button>
        <button data-delete="${s.id}" class="w-9 h-9 rounded-lg border border-rule hover:border-red-500 hover:text-red-500 flex items-center justify-center"><i class="fa-solid fa-trash"></i></button>
      </div>
    </div>
  `).join("");

  list.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => openServiceModal(allServices.find((s) => s.id === btn.dataset.edit)));
  });
  list.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => handleDeleteService(btn.dataset.delete));
  });
}

const serviceModal = document.getElementById("service-modal");
document.getElementById("add-service-btn").addEventListener("click", () => openServiceModal(null));
document.getElementById("service-modal-close").addEventListener("click", closeServiceModal);
serviceModal.addEventListener("click", (e) => { if (e.target === serviceModal) closeServiceModal(); });
document.getElementById("service-form").addEventListener("submit", handleServiceSubmit);

function openServiceModal(service) {
  document.getElementById("service-modal-title").textContent = service ? "Edit Service" : "Add Service";
  document.getElementById("s-id").value = service?.id || "";
  document.getElementById("s-name").value = service?.name || "";
  document.getElementById("s-description").value = service?.description || "";
  document.getElementById("s-price").value = service?.price || "";
  document.getElementById("s-unit").value = service?.unit || "per page";
  document.getElementById("s-icon").value = service?.icon || "fa-file-lines";
  document.getElementById("s-order").value = service?.order ?? (allServices.length + 1);
  document.getElementById("s-active").checked = service?.active !== false;

  serviceModal.classList.remove("hidden");
  serviceModal.classList.add("flex");
}
function closeServiceModal() {
  serviceModal.classList.add("hidden");
  serviceModal.classList.remove("flex");
}

async function handleServiceSubmit(e) {
  e.preventDefault();
  const btn = document.getElementById("service-submit");
  const btnText = document.getElementById("service-submit-text");
  btn.disabled = true;
  btnText.innerHTML = `<span class="spinner"></span>`;

  const id = document.getElementById("s-id").value;
  const data = {
    name: document.getElementById("s-name").value.trim(),
    description: document.getElementById("s-description").value.trim(),
    price: document.getElementById("s-price").value.trim(),
    unit: document.getElementById("s-unit").value.trim(),
    icon: document.getElementById("s-icon").value,
    order: Number(document.getElementById("s-order").value) || 0,
    active: document.getElementById("s-active").checked
  };

  try {
    if (id) {
      await updateDoc(doc(db, "services", id), data);
      showToast("Service updated.");
    } else {
      await addDoc(collection(db, "services"), data);
      showToast("Service added.");
    }
    closeServiceModal();
  } catch (err) {
    console.error(err);
    showToast("Failed to save service.", "error");
  } finally {
    btn.disabled = false;
    btnText.textContent = "Save Service";
  }
}

async function handleDeleteService(id) {
  const service = allServices.find((s) => s.id === id);
  if (!service) return;
  if (!confirm(`Delete "${service.name}"? This cannot be undone.`)) return;
  try {
    await deleteDoc(doc(db, "services", id));
    showToast(`"${service.name}" deleted.`);
  } catch (err) {
    console.error(err);
    showToast("Failed to delete service.", "error");
  }
}

/* ================================================================
   LEADS
   ================================================================ */

function subscribeToLeads() {
  const q = query(collection(db, "leads"), orderBy("createdAt", "desc"));
  onSnapshot(
    q,
    (snap) => {
      allLeads = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      document.getElementById("leads-loading").classList.add("hidden");
      renderLeadStats();
      applyLeadFilter();
    },
    (err) => {
      console.error("Leads subscription failed:", err);
      document.getElementById("leads-loading").innerHTML =
        `<p class="text-red-500 text-sm">Couldn't load leads. Check your Firestore configuration.</p>`;
    }
  );
}

function renderLeadStats() {
  document.getElementById("stat-total").textContent = allLeads.length;

  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const thisWeek = allLeads.filter((l) => (l.createdAt?.toMillis?.() || 0) >= weekAgo).length;
  document.getElementById("stat-week").textContent = thisWeek;

  const counts = {};
  allLeads.forEach((l) => { if (l.service) counts[l.service] = (counts[l.service] || 0) + 1; });
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  document.getElementById("stat-top-service").textContent = top ? top[0] : "—";
}

document.getElementById("search-input").addEventListener("input", applyLeadFilter);

function applyLeadFilter() {
  const term = document.getElementById("search-input").value.trim().toLowerCase();
  const filtered = !term
    ? allLeads
    : allLeads.filter((l) => [l.name, l.phone, l.service].some((f) => (f || "").toLowerCase().includes(term)));
  renderLeadsTable(filtered);
}

function renderLeadsTable(leads) {
  const tbody = document.getElementById("leads-tbody");
  const empty = document.getElementById("leads-empty");

  if (!leads.length) {
    tbody.innerHTML = "";
    empty.classList.remove("hidden");
    return;
  }
  empty.classList.add("hidden");

  tbody.innerHTML = leads.map((l) => {
    const waMsg = `Hi ${l.name}, following up on your booking request for ${l.service || "our service"}.`;
    const created = l.createdAt?.toDate ? l.createdAt.toDate().toLocaleString() : "—";
    return `
    <tr class="hover:bg-paper/60 transition">
      <td class="py-4 px-5">
        <p class="font-medium">${escapeHtml(l.name)}</p>
        <p class="text-inksoft text-xs">${escapeHtml(l.phone)}</p>
      </td>
      <td class="py-4 px-5 text-xs">${escapeHtml(l.service) || "—"}</td>
      <td class="py-4 px-5 text-xs">${escapeHtml(l.pagesOrSlides) || "—"}</td>
      <td class="py-4 px-5 text-xs">${escapeHtml(l.deadline) || "—"}</td>
      <td class="py-4 px-5 text-xs">${created}</td>
      <td class="py-4 px-5">
        <div class="flex items-center justify-end gap-2">
          <a href="${buildWhatsAppLink(waMsg, String(l.phone || "").replace(/\D/g, ""))}" target="_blank" rel="noopener"
             class="w-8 h-8 rounded-lg border border-rule hover:border-green flex items-center justify-center hover:text-green-dark" title="Message on WhatsApp">
            <i class="fa-brands fa-whatsapp"></i>
          </a>
          <button data-delete-lead="${l.id}" class="w-8 h-8 rounded-lg border border-rule hover:border-red-500 hover:text-red-500 flex items-center justify-center" title="Delete">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </td>
    </tr>`;
  }).join("");

  tbody.querySelectorAll("[data-delete-lead]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this lead?")) return;
      try {
        await deleteDoc(doc(db, "leads", btn.dataset.deleteLead));
      } catch (err) {
        console.error(err);
        showToast("Failed to delete lead.", "error");
      }
    });
  });
}

document.getElementById("export-btn").addEventListener("click", () => {
  if (!allLeads.length) {
    showToast("No leads to export.", "error");
    return;
  }
  const rows = allLeads.map((l) => ({
    "Name": l.name, "Phone": l.phone, "Service": l.service,
    "Pages/Slides": l.pagesOrSlides, "Deadline": l.deadline, "Notes": l.notes,
    "Received": l.createdAt?.toDate ? l.createdAt.toDate().toLocaleString() : ""
  }));
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Leads");
  XLSX.writeFile(wb, `student-service-hub-leads-${new Date().toISOString().slice(0, 10)}.xlsx`);
});

// ---------- Utils ----------
function escapeHtml(str) {
  if (str === undefined || str === null) return "";
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
