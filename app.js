// ==========================================
// CONFIGURATION - UPDATE YOUR WHATSAPP NUMBER
// ==========================================
const WHATSAPP_NUMBER = "919876543210"; // Format: CountryCode + Number (no + or spaces)
const BAKERY_NAME = "Crumb & Cream Homemade Bakery";

// ==========================================
// 1. DYNAMIC HEADER & FOOTER LOADER
// ==========================================
async function loadSharedComponents() {
  try {
    const [headerRes, footerRes] = await Promise.all([
      fetch("header.html"),
      fetch("footer.html"),
    ]);

    if (headerRes.ok) {
      document.getElementById("header-placeholder").innerHTML = await headerRes.text();
      highlightActiveNav();
      initMobileMenu();
    }

    if (footerRes.ok) {
      document.getElementById("footer-placeholder").innerHTML = await footerRes.text();
    }

    injectOrderModal();
  } catch (err) {
    console.error("Component load error (use VS Code Live Server for fetch):", err);
  }
}

// Highlight active page link in Navbar
function highlightActiveNav() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-link").forEach((link) => {
    if (link.getAttribute("href") === currentPage) {
      link.classList.add("text-rose-600", "font-bold");
      link.classList.remove("text-stone-700");
    }
  });
}

// Mobile Menu Toggle
function initMobileMenu() {
  const btn = document.getElementById("mobile-menu-btn");
  const menu = document.getElementById("mobile-menu");
  if (btn && menu) {
    btn.addEventListener("click", () => {
      menu.classList.toggle("hidden");
    });
  }
}

// ==========================================
// 2. SCROLL REVEAL & UI LOAD ANIMATIONS
// ==========================================
function initAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.remove("opacity-0", "translate-y-8", "scale-95");
          entry.target.classList.add("opacity-100", "translate-y-0", "scale-100");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

// ==========================================
// 3. WHATSAPP QUICK ORDER MODAL & REDIRECT
// ==========================================
function injectOrderModal() {
  const modalHTML = `
    <div id="orderModal" class="fixed inset-0 z-50 hidden items-center justify-center bg-black/60 backdrop-blur-sm p-4 transition-opacity">
      <div class="bg-white rounded-3xl max-w-md w-full p-6 md:p-8 shadow-2xl border border-rose-100 transform transition-all scale-95 opacity-0" id="orderModalBox">
        <div class="flex justify-between items-center mb-4">
          <div>
            <span class="text-xs font-bold uppercase tracking-wider text-rose-600">100% Freshly Baked</span>
            <h3 class="text-2xl font-bold text-stone-900 font-serif">Order on WhatsApp</h3>
          </div>
          <button onclick="closeOrderModal()" class="w-9 h-9 rounded-full bg-stone-100 hover:bg-rose-100 text-stone-600 hover:text-rose-600 flex items-center justify-center transition">✕</button>
        </div>

        <form id="quickOrderForm" onsubmit="sendQuickWhatsAppOrder(event)" class="space-y-4">
          <div>
            <label class="block text-sm font-semibold text-stone-700 mb-1">Selected Cake / Item</label>
            <input type="text" id="modalCakeName" required class="w-full px-4 py-2.5 rounded-xl border border-stone-200 bg-amber-50/40 font-medium text-stone-900 focus:outline-none focus:border-rose-500">
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div>
              <label class="block text-sm font-semibold text-stone-700 mb-1">Weight / Size</label>
              <select id="modalWeight" class="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-500">
                <option value="500g (Half Kg)">500g (Half Kg)</option>
                <option value="1 Kg">1 Kg</option>
                <option value="1.5 Kg">1.5 Kg</option>
                <option value="2 Kg">2 Kg</option>
                <option value="Box of 6">Box of 6</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-semibold text-stone-700 mb-1">Preference</label>
              <select id="modalEggless" class="w-full px-3 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-500">
                <option value="100% Eggless">100% Eggless</option>
                <option value="With Egg">With Egg</option>
              </select>
            </div>
          </div>

          <div>
            <label class="block text-sm font-semibold text-stone-700 mb-1">Delivery Date</label>
            <input type="date" id="modalDate" required class="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-500">
          </div>

          <div>
            <label class="block text-sm font-semibold text-stone-700 mb-1">Message on Cake (Optional)</label>
            <input type="text" id="modalCakeMsg" placeholder="e.g. Happy Birthday Aarav!" class="w-full px-4 py-2.5 rounded-xl border border-stone-200 focus:outline-none focus:border-rose-500">
          </div>

          <button type="submit" class="w-full py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-lg shadow-emerald-600/20 flex items-center justify-center gap-2 transition transform hover:-translate-y-0.5">
            <span>Send Order via WhatsApp</span>
            <svg class="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.582 2.128 2.182-.573c.978.58 1.911.928 3.145.929 3.178 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.764-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.299.045-.677.063-1.092-.069-.252-.08-.575-.187-.988-.365-1.739-.751-2.874-2.502-2.961-2.617-.087-.116-.708-.94-.708-1.793s.448-1.273.607-1.446c.159-.173.346-.217.462-.217l.332.006c.106.005.249-.04.39.298.144.347.491 1.2.534 1.287.043.087.072.188.014.304-.058.116-.087.188-.173.289l-.26.304c-.087.086-.177.18-.076.354.101.174.449.741.964 1.201.662.591 1.221.774 1.394.86s.274.072.376-.043c.101-.116.433-.506.549-.68.116-.173.231-.145.39-.087s1.011.477 1.184.564.289.13.332.202c.045.072.045.419-.1.824z"/></svg>
          </button>
        </form>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", modalHTML);
}

function openOrderModal(cakeName = "Custom Homemade Cake", price = "") {
  const modal = document.getElementById("orderModal");
  const box = document.getElementById("orderModalBox");
  const input = document.getElementById("modalCakeName");
  const dateInput = document.getElementById("modalDate");

  input.value = price ? `${cakeName} (${price})` : cakeName;
  dateInput.min = new Date().toISOString().split("T")[0];

  modal.classList.remove("hidden");
  modal.classList.add("flex");
  setTimeout(() => {
    box.classList.remove("scale-95", "opacity-0");
    box.classList.add("scale-100", "opacity-100");
  }, 10);
}

function closeOrderModal() {
  const modal = document.getElementById("orderModal");
  const box = document.getElementById("orderModalBox");
  box.classList.remove("scale-100", "opacity-100");
  box.classList.add("scale-95", "opacity-0");
  setTimeout(() => {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
  }, 200);
}

function sendQuickWhatsAppOrder(e) {
  e.preventDefault();
  const cake = document.getElementById("modalCakeName").value;
  const weight = document.getElementById("modalWeight").value;
  const eggless = document.getElementById("modalEggless").value;
  const date = document.getElementById("modalDate").value;
  const msg = document.getElementById("modalCakeMsg").value || "None";

  const text = `Hello *${BAKERY_NAME}*! 🎂\nI would like to place an order:\n\n• *Item:* ${cake}\n• *Size/Weight:* ${weight}\n• *Type:* ${eggless}\n• *Delivery Date:* ${date}\n• *Message on Cake:* ${msg}\n\nPlease confirm availability & total amount.`;

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
  window.open(url, "_blank");
  closeOrderModal();
}

// Direct Custom Form WhatsApp Sender (Used in Contact Page)
function sendCustomFormToWhatsApp(e) {
  e.preventDefault();
  const name = document.getElementById("custName").value;
  const phone = document.getElementById("custPhone").value;
  const flavor = document.getElementById("custFlavor").value;
  const weight = document.getElementById("custWeight").value;
  const date = document.getElementById("custDate").value;
  const address = document.getElementById("custAddress").value;
  const notes = document.getElementById("custNotes").value || "Standard design";

  const text = `Hello *${BAKERY_NAME}*! 🍰\nNew Custom Cake Inquiry:\n\n👤 *Name:* ${name}\n📞 *Phone:* ${phone}\n🎂 *Flavor:* ${flavor}\n⚖️ *Weight:* ${weight}\n📅 *Event Date:* ${date}\n📍 *Address:* ${address}\n✨ *Custom Details:* ${notes}`;

  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`, "_blank");
}

document.addEventListener("DOMContentLoaded", () => {
  loadSharedComponents();
  initAnimations();
});