/* =========================================================
   LIVESTOCK - STATIC FRONTEND PROTOTYPE
   File: script.js
   Purpose:
   - Load JSON data
   - Render livestock cards
   - Simulate details, chat, auction, map, dashboard, add listing
   - Active navbar state
   - Active modal state
   - Mobile navbar close
========================================================= */

let livestockData = [];
let statsData = {};
let selectedLivestock = null;
let selectedAuctionItem = null;

/* =========================
   BOOTSTRAP MODALS
========================= */
let detailsModal;
let chatModal;
let auctionModal;
let addListingModal;
let signinModal;
let prototypeToast;

/* =========================
   START APP
========================= */
document.addEventListener("DOMContentLoaded", () => {
  setupBootstrapComponents();
  loadData();
  setupEventListeners();
  setupActiveNavigation();
});

/* =========================
   SETUP BOOTSTRAP
========================= */
function setupBootstrapComponents() {
  detailsModal = new bootstrap.Modal(document.getElementById("detailsModal"));
  chatModal = new bootstrap.Modal(document.getElementById("chatModal"));
  auctionModal = new bootstrap.Modal(document.getElementById("auctionModal"));
  addListingModal = new bootstrap.Modal(document.getElementById("addListingModal"));
  signinModal = new bootstrap.Modal(document.getElementById("signinModal"));
  prototypeToast = new bootstrap.Toast(document.getElementById("prototypeToast"));

  setupModalActiveStates();
}

/* =========================
   ACTIVE MODAL STATE
========================= */
function setupModalActiveStates() {
  const modals = document.querySelectorAll(".modal");

  modals.forEach((modal) => {
    modal.addEventListener("show.bs.modal", () => {
      modal.classList.add("active-modal");

      const modalContent = modal.querySelector(".modal-content");
      if (modalContent) {
        modalContent.classList.add("active");
      }
    });

    modal.addEventListener("hidden.bs.modal", () => {
      modal.classList.remove("active-modal");

      const modalContent = modal.querySelector(".modal-content");
      if (modalContent) {
        modalContent.classList.remove("active");
      }
    });
  });
}

/* =========================
   LOAD JSON DATA
========================= */
async function loadData() {
  try {
    const response = await fetch("data.json");

    if (!response.ok) {
      throw new Error("Unable to load data.json");
    }

    const data = await response.json();

    livestockData = data.livestock || [];
    statsData = data.stats || {};

    normalizeSellerNames();
    renderEverything();
  } catch (error) {
    console.warn("Using fallback data because data.json was not loaded.", error);

    livestockData = getFallbackLivestock();
    statsData = {
      activeListings: livestockData.length,
      verifiedFarmers: 3,
      messages: 4,
      totalSales: 28500
    };

    renderEverything();
  }
}

/* =========================
   FORCE SELLER NAME
========================= */
function normalizeSellerNames() {
  livestockData = livestockData.map((item) => {
    return {
      ...item,
      seller: "Alixa Rose Gudelosao"
    };
  });
}

/* =========================
   FALLBACK DATA
========================= */
function getFallbackLivestock() {
  return [
    {
      id: 1,
      name: "Large White Hog",
      category: "Hog / Pig",
      breed: "Large White",
      price: 6500,
      location: "Buenavista, Bohol",
      age: "5 months",
      weight: "90 kg",
      vaccinated: true,
      healthRecord: "Verified",
      seller: "Alixa Rose Gudelosao",
      rating: 4.7,
      status: "Available",
      auction: false,
      image: "images/pig.jpg",
      description: "Healthy Large White Hog raised by a verified farmer. Suitable for meat production and local trading."
    },
    {
      id: 2,
      name: "Boer Crossbred Goat",
      category: "Goat",
      breed: "Boer Crossbred",
      price: 4800,
      location: "Sagbayan, Bohol",
      age: "8 months",
      weight: "35 kg",
      vaccinated: true,
      healthRecord: "Verified",
      seller: "Alixa Rose Gudelosao",
      rating: 4.5,
      status: "For Auction",
      auction: true,
      image: "images/goat.jpg",
      description: "Strong and healthy Boer crossbred goat available for bidding. Good for breeding or farm expansion."
    },
    {
      id: 3,
      name: "Native Cow",
      category: "Cattle / Cow",
      breed: "Native",
      price: 28000,
      location: "Bilar, Bohol",
      age: "2 years",
      weight: "230 kg",
      vaccinated: true,
      healthRecord: "Checked",
      seller: "Alixa Rose Gudelosao",
      rating: 4.8,
      status: "Available",
      auction: false,
      image: "images/cow.jpg",
      description: "Healthy native cow suitable for farm use, breeding, or livestock investment."
    },
    {
      id: 4,
      name: "Native Chicken",
      category: "Poultry",
      breed: "Native",
      price: 350,
      location: "Tagbilaran City, Bohol",
      age: "3 months",
      weight: "1.2 kg",
      vaccinated: false,
      healthRecord: "Basic Check",
      seller: "Alixa Rose Gudelosao",
      rating: 4.3,
      status: "Available",
      auction: false,
      image: "images/chicken.jpg",
      description: "Native chicken raised in a local backyard farm. Ideal for small-scale poultry buyers."
    },
    {
      id: 5,
      name: "Philippine Carabao",
      category: "Carabao",
      breed: "Philippine Native",
      price: 35000,
      location: "Ubay, Bohol",
      age: "3 years",
      weight: "320 kg",
      vaccinated: true,
      healthRecord: "Verified",
      seller: "Alixa Rose Gudelosao",
      rating: 4.9,
      status: "Available",
      auction: false,
      image: "images/carabao.jpg",
      description: "Strong Philippine native carabao suitable for farm work, transport, and breeding."
    },
    {
      id: 6,
      name: "Young Horse",
      category: "Horse",
      breed: "Local Breed",
      price: 42000,
      location: "Carmen, Bohol",
      age: "2 years",
      weight: "260 kg",
      vaccinated: true,
      healthRecord: "Checked",
      seller: "Alixa Rose Gudelosao",
      rating: 4.6,
      status: "For Auction",
      auction: true,
      image: "images/horse.jpg",
      description: "Young local horse available for auction. Healthy, active, and suitable for farm or transport use."
    }
  ];
}

/* =========================
   RENDER ALL
========================= */
function renderEverything() {
  renderStats();
  renderLivestockCards(livestockData);
  renderNearbyList();
  renderDashboard();
}

/* =========================
   EVENT LISTENERS
========================= */
function setupEventListeners() {
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");
  const resetFilterBtn = document.getElementById("resetFilterBtn");

  if (searchInput) {
    searchInput.addEventListener("input", filterLivestock);
  }

  if (categoryFilter) {
    categoryFilter.addEventListener("change", filterLivestock);
  }

  if (resetFilterBtn) {
    resetFilterBtn.addEventListener("click", resetFilters);
  }

  setupAddListingButtons();
  setupSignin();
  setupChat();
  setupAuction();
  setupDashboardActions();
  setupMapPins();
  setupNavbarCloseOnClick();
}

/* =========================
   ACTIVE NAVIGATION
========================= */
function setupActiveNavigation() {
  const sections = document.querySelectorAll("section[id]");
  const navLinks = document.querySelectorAll(".navbar-nav .nav-link");

  function updateActiveLink() {
    let currentSection = "home";

    sections.forEach((section) => {
      const sectionTop = section.offsetTop - 130;

      if (window.scrollY >= sectionTop) {
        currentSection = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove("active");

      if (link.getAttribute("href") === `#${currentSection}`) {
        link.classList.add("active");
      }
    });
  }

  window.addEventListener("scroll", updateActiveLink);
  window.addEventListener("resize", updateActiveLink);

  updateActiveLink();
}

/* =========================
   ADD LISTING BUTTONS
========================= */
function setupAddListingButtons() {
  const buttons = [
    "navAddListingBtn",
    "heroAddListingBtn",
    "dashboardAddListingBtn",
    "topAddListingBtn"
  ];

  buttons.forEach((id) => {
    const button = document.getElementById(id);

    if (button) {
      button.addEventListener("click", () => {
        addListingModal.show();
      });
    }
  });

  const form = document.getElementById("addListingForm");

  if (form) {
    form.addEventListener("submit", handleAddListing);
  }
}

/* =========================
   SIGN IN SIMULATION
========================= */
function setupSignin() {
  const openSigninBtn = document.getElementById("openSigninBtn");
  const signinForm = document.getElementById("signinForm");

  if (openSigninBtn) {
    openSigninBtn.addEventListener("click", () => {
      signinModal.show();
    });
  }

  if (signinForm) {
    signinForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const alertBox = document.getElementById("signinAlert");

      if (alertBox) {
        alertBox.classList.remove("d-none");
      }

      showToast("Sign in simulated successfully.");

      setTimeout(() => {
        signinModal.hide();

        if (alertBox) {
          alertBox.classList.add("d-none");
        }

        signinForm.reset();
      }, 900);
    });
  }
}

/* =========================
   RENDER STATS
========================= */
function renderStats() {
  const activeListings = statsData.activeListings || livestockData.length;
  const verifiedFarmers = statsData.verifiedFarmers || 0;
  const messages = statsData.messages || 0;
  const totalSales = statsData.totalSales || 0;

  setText("statActiveListings", activeListings);
  setText("statVerifiedFarmers", verifiedFarmers);
  setText("statTotalSales", formatCurrency(totalSales));

  setText("dashActiveListings", activeListings);
  setText("dashMessages", messages);
  setText("dashTotalSales", formatCurrency(totalSales));
}

/* =========================
   RENDER LIVESTOCK CARDS
========================= */
function renderLivestockCards(items) {
  const grid = document.getElementById("livestockGrid");
  const emptyState = document.getElementById("emptyState");

  if (!grid) return;

  grid.innerHTML = "";

  if (!items.length) {
    if (emptyState) {
      emptyState.classList.remove("d-none");
    }

    return;
  }

  if (emptyState) {
    emptyState.classList.add("d-none");
  }

  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "col-md-6 col-lg-4";

    card.innerHTML = `
      <div class="livestock-card">
        <div class="livestock-image">
          <img
            src="${escapeHTML(item.image)}"
            alt="${escapeHTML(item.name)}"
            onerror="this.src='https://placehold.co/600x400/e8f3ed/0f3d2e?text=Livestock';"
          />

          <span class="status-badge ${item.auction ? "badge-auction" : "badge-available"}">
            ${escapeHTML(item.status)}
          </span>
        </div>

        <div class="livestock-content">
          <div class="livestock-meta">
            <span>${escapeHTML(item.category)}</span>
            <span><i class="bi bi-star-fill"></i> ${item.rating || "4.5"}</span>
          </div>

          <h3>${escapeHTML(item.name)}</h3>

          <p class="livestock-location">
            <i class="bi bi-geo-alt-fill"></i>
            ${escapeHTML(item.location)}
          </p>

          <p class="livestock-seller">
            <i class="bi bi-person-check-fill"></i>
            ${escapeHTML(item.seller)}
          </p>

          <div class="livestock-price">
            ${formatCurrency(item.price)}
          </div>

          <div class="livestock-actions">
            <button class="btn btn-success btn-sm" onclick="openDetails(${item.id})">
              View Details
            </button>

            <button class="btn btn-outline-success btn-sm" onclick="openChat(${item.id})">
              Chat
            </button>

            ${
              item.auction
                ? `<button class="btn btn-gold btn-sm" onclick="openAuction(${item.id})">
                    Auction
                  </button>`
                : ""
            }
          </div>
        </div>
      </div>
    `;

    grid.appendChild(card);
  });
}

/* =========================
   FILTER LIVESTOCK
========================= */
function filterLivestock() {
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");

  const keyword = searchInput ? searchInput.value.toLowerCase().trim() : "";
  const category = categoryFilter ? categoryFilter.value : "All";

  const filtered = livestockData.filter((item) => {
    const searchableText = `
      ${item.name}
      ${item.category}
      ${item.breed}
      ${item.location}
      ${item.seller}
      ${item.description}
    `.toLowerCase();

    const matchesKeyword = searchableText.includes(keyword);
    const matchesCategory = category === "All" || item.category === category;

    return matchesKeyword && matchesCategory;
  });

  renderLivestockCards(filtered);
}

/* =========================
   RESET FILTERS
========================= */
function resetFilters() {
  const searchInput = document.getElementById("searchInput");
  const categoryFilter = document.getElementById("categoryFilter");

  if (searchInput) {
    searchInput.value = "";
  }

  if (categoryFilter) {
    categoryFilter.value = "All";
  }

  renderLivestockCards(livestockData);
  showToast("Filters reset.");
}

/* =========================
   OPEN DETAILS MODAL
========================= */
function openDetails(id) {
  const item = findLivestock(id);

  if (!item) return;

  selectedLivestock = item;

  setText("detailsTitle", item.name);

  const detailsBody = document.getElementById("detailsBody");

  detailsBody.innerHTML = `
    <div class="details-layout">
      <div class="details-image">
        <img
          src="${escapeHTML(item.image)}"
          alt="${escapeHTML(item.name)}"
          onerror="this.src='https://placehold.co/700x500/e8f3ed/0f3d2e?text=Livestock';"
        />
      </div>

      <div class="details-info">
        <span class="status-badge ${item.auction ? "badge-auction" : "badge-available"}">
          ${escapeHTML(item.status)}
        </span>

        <h3>${escapeHTML(item.name)}</h3>
        <h4>${formatCurrency(item.price)}</h4>

        <p class="text-muted">${escapeHTML(item.description)}</p>

        <div class="details-grid">
          <div>
            <small>Category</small>
            <strong>${escapeHTML(item.category)}</strong>
          </div>

          <div>
            <small>Breed</small>
            <strong>${escapeHTML(item.breed)}</strong>
          </div>

          <div>
            <small>Age</small>
            <strong>${escapeHTML(item.age)}</strong>
          </div>

          <div>
            <small>Weight</small>
            <strong>${escapeHTML(item.weight)}</strong>
          </div>

          <div>
            <small>Vaccinated</small>
            <strong>${item.vaccinated ? "Yes" : "No"}</strong>
          </div>

          <div>
            <small>Health Record</small>
            <strong>${escapeHTML(item.healthRecord)}</strong>
          </div>

          <div>
            <small>Location</small>
            <strong>${escapeHTML(item.location)}</strong>
          </div>

          <div>
            <small>Seller</small>
            <strong>${escapeHTML(item.seller)}</strong>
          </div>
        </div>

        <div class="seller-box">
          <i class="bi bi-person-check-fill"></i>
          <div>
            <strong>${escapeHTML(item.seller)}</strong>
            <p>Verified seller rating: ${item.rating || "4.5"} / 5</p>
          </div>
        </div>

        <div class="modal-actions">
          <button class="btn btn-success" onclick="openChatFromDetails()">
            <i class="bi bi-chat-dots me-1"></i>
            Chat Seller
          </button>

          ${
            item.auction
              ? `<button class="btn btn-gold" onclick="openAuctionFromDetails()">
                  <i class="bi bi-hammer me-1"></i>
                  Join Auction
                </button>`
              : `<button class="btn btn-gold" onclick="simulateBuyNow()">
                  <i class="bi bi-bag-check me-1"></i>
                  Buy Now
                </button>`
          }
        </div>
      </div>
    </div>
  `;

  detailsModal.show();
}

/* =========================
   CHAT MODAL
========================= */
function setupChat() {
  const sendChatBtn = document.getElementById("sendChatBtn");
  const chatInput = document.getElementById("chatInput");

  if (sendChatBtn) {
    sendChatBtn.addEventListener("click", sendChatMessage);
  }

  if (chatInput) {
    chatInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        sendChatMessage();
      }
    });
  }
}

function openChat(id) {
  const item = findLivestock(id);

  if (!item) return;

  selectedLivestock = item;

  setText("chatSellerName", `Chat with ${item.seller}`);

  const chatBox = document.getElementById("chatBox");

  chatBox.innerHTML = `
    <div class="chat-message seller">
      <p>Hello! This is ${escapeHTML(item.seller)}. How can I help you?</p>
      <span>10:30 AM</span>
    </div>

    <div class="chat-message buyer">
      <p>Is the ${escapeHTML(item.name)} still available?</p>
      <span>10:31 AM</span>
    </div>

    <div class="chat-message seller">
      <p>Yes, it is still available.</p>
      <span>10:32 AM</span>
    </div>
  `;

  document.getElementById("chatInput").value = "";
  chatModal.show();

  scrollChatToBottom();
}

function openChatFromDetails() {
  if (!selectedLivestock) return;

  detailsModal.hide();

  setTimeout(() => {
    openChat(selectedLivestock.id);
  }, 300);
}

function sendChatMessage() {
  const input = document.getElementById("chatInput");
  const chatBox = document.getElementById("chatBox");

  if (!input || !chatBox) return;

  const message = input.value.trim();

  if (!message) return;

  chatBox.insertAdjacentHTML(
    "beforeend",
    `
      <div class="chat-message buyer">
        <p>${escapeHTML(message)}</p>
        <span>Now</span>
      </div>
    `
  );

  input.value = "";
  scrollChatToBottom();

  setTimeout(() => {
    chatBox.insertAdjacentHTML(
      "beforeend",
      `
        <div class="chat-message seller">
          <p>Thank you! The livestock is still available.</p>
          <span>Now</span>
        </div>
      `
    );

    scrollChatToBottom();
  }, 700);
}

function scrollChatToBottom() {
  const chatBox = document.getElementById("chatBox");

  if (!chatBox) return;

  setTimeout(() => {
    chatBox.scrollTop = chatBox.scrollHeight;
  }, 100);
}

/* =========================
   AUCTION MODAL
========================= */
function setupAuction() {
  const placeBidBtn = document.getElementById("placeBidBtn");
  const bidInput = document.getElementById("bidInput");

  if (placeBidBtn) {
    placeBidBtn.addEventListener("click", placeBid);
  }

  if (bidInput) {
    bidInput.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        placeBid();
      }
    });
  }
}

function openAuction(id) {
  const item = findLivestock(id);

  if (!item) return;

  selectedAuctionItem = {
    ...item,
    currentBid: item.price,
    bids: [
      {
        name: "Pedro S.",
        amount: Math.max(item.price - 300, 0)
      },
      {
        name: "Maria L.",
        amount: item.price
      }
    ]
  };

  setText("auctionTitle", `${item.name} Auction`);
  setText("currentBid", formatCurrency(selectedAuctionItem.currentBid));

  renderBidHistory();

  const bidInput = document.getElementById("bidInput");

  if (bidInput) {
    bidInput.value = "";
    bidInput.min = selectedAuctionItem.currentBid + 1;
  }

  auctionModal.show();
}

function openAuctionFromDetails() {
  if (!selectedLivestock) return;

  detailsModal.hide();

  setTimeout(() => {
    openAuction(selectedLivestock.id);
  }, 300);
}

function renderBidHistory() {
  const bidHistory = document.getElementById("bidHistory");

  if (!bidHistory || !selectedAuctionItem) return;

  bidHistory.innerHTML = "";

  selectedAuctionItem.bids
    .slice()
    .reverse()
    .forEach((bid) => {
      const li = document.createElement("li");

      li.innerHTML = `
        <span>${escapeHTML(bid.name)}</span>
        <strong>${formatCurrency(bid.amount)}</strong>
      `;

      bidHistory.appendChild(li);
    });
}

function placeBid() {
  if (!selectedAuctionItem) return;

  const input = document.getElementById("bidInput");

  if (!input) return;

  const bidAmount = Number(input.value);

  if (!bidAmount || bidAmount <= selectedAuctionItem.currentBid) {
    showToast("Your bid must be higher than the current bid.");
    return;
  }

  selectedAuctionItem.currentBid = bidAmount;
  selectedAuctionItem.bids.push({
    name: "You",
    amount: bidAmount
  });

  setText("currentBid", formatCurrency(bidAmount));

  input.value = "";
  input.min = bidAmount + 1;

  renderBidHistory();
  showToast("Your bid was placed successfully.");
}

/* =========================
   MAP SIMULATION
========================= */
function setupMapPins() {
  document.addEventListener("click", (event) => {
    const pin = event.target.closest(".map-pin");

    if (!pin) return;

    const id = Number(pin.dataset.id);
    openDetails(id);
  });
}

function renderNearbyList() {
  const nearbyList = document.getElementById("nearbyList");

  if (!nearbyList) return;

  nearbyList.innerHTML = "";

  livestockData.slice(0, 4).forEach((item) => {
    const button = document.createElement("button");
    button.className = "nearby-item";
    button.type = "button";

    button.innerHTML = `
      <div>
        <strong>${escapeHTML(item.name)}</strong>
        <span>${escapeHTML(item.location)}</span>
      </div>

      <b>${formatCurrency(item.price)}</b>
    `;

    button.addEventListener("click", () => openDetails(item.id));

    nearbyList.appendChild(button);
  });
}

/* =========================
   DASHBOARD
========================= */
function setupDashboardActions() {
  const approveFarmerBtn = document.getElementById("approveFarmerBtn");

  if (approveFarmerBtn) {
    approveFarmerBtn.addEventListener("click", approveFarmer);
  }
}

function renderDashboard() {
  const dashboardListings = document.getElementById("dashboardListings");

  if (!dashboardListings) return;

  dashboardListings.innerHTML = "";

  livestockData.slice(0, 3).forEach((item) => {
    const row = document.createElement("div");
    row.className = "dashboard-listing-item";

    row.innerHTML = `
      <div>
        <strong>${escapeHTML(item.name)}</strong>
        <span>${escapeHTML(item.location)} • ${formatCurrency(item.price)}</span>
      </div>

      <button class="btn btn-sm btn-outline-success" onclick="markAsSold(this)">
        Mark as Sold
      </button>
    `;

    dashboardListings.appendChild(row);
  });
}

function approveFarmer() {
  const farmerStatus = document.getElementById("farmerStatus");

  if (!farmerStatus) return;

  farmerStatus.innerHTML = `
    <i class="bi bi-patch-check-fill"></i>
    Verified Farmer
  `;

  farmerStatus.classList.add("is-approved");

  showToast("Farmer verification approved.");
}

function markAsSold(button) {
  button.textContent = "Sold";
  button.classList.remove("btn-outline-success");
  button.classList.add("btn-secondary");
  button.disabled = true;

  showToast("Listing marked as sold.");
}

/* =========================
   ADD NEW LIVESTOCK
========================= */
function handleAddListing(event) {
  event.preventDefault();

  const newName = document.getElementById("newName").value.trim();
  const newCategory = document.getElementById("newCategory").value;
  const newBreed = document.getElementById("newBreed").value.trim();
  const newPrice = Number(document.getElementById("newPrice").value);
  const newLocation = document.getElementById("newLocation").value.trim();
  const newImage = document.getElementById("newImage").value.trim();
  const newDescription = document.getElementById("newDescription").value.trim();

  const newItem = {
    id: Date.now(),
    name: newName,
    category: newCategory,
    breed: newBreed,
    price: newPrice,
    location: newLocation,
    age: "Not specified",
    weight: "Not specified",
    vaccinated: false,
    healthRecord: "For checking",
    seller: "Alixa Rose Gudelosao",
    rating: 4.7,
    status: "Available",
    auction: false,
    image: newImage || "https://placehold.co/600x400/e8f3ed/0f3d2e?text=New+Livestock",
    description: newDescription
  };

  livestockData.unshift(newItem);

  statsData.activeListings = livestockData.length;

  renderEverything();

  const alertBox = document.getElementById("addListingAlert");

  if (alertBox) {
    alertBox.classList.remove("d-none");
  }

  showToast("New livestock listing added to the prototype.");

  setTimeout(() => {
    addListingModal.hide();
    event.target.reset();

    if (alertBox) {
      alertBox.classList.add("d-none");
    }

    const livestockSection = document.getElementById("livestock");

    if (livestockSection) {
      livestockSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    }
  }, 1000);
}

/* =========================
   BUY NOW SIMULATION
========================= */
function simulateBuyNow() {
  showToast("Buy Now action simulated. No real payment is connected.");
}

/* =========================
   NAVBAR MOBILE CLOSE
========================= */
function setupNavbarCloseOnClick() {
  const navLinks = document.querySelectorAll(".navbar-nav .nav-link");
  const navbarCollapse = document.getElementById("mainNavbar");

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      if (!navbarCollapse) return;

      if (navbarCollapse.classList.contains("show")) {
        const collapseInstance =
          bootstrap.Collapse.getInstance(navbarCollapse) ||
          new bootstrap.Collapse(navbarCollapse, {
            toggle: false
          });

        collapseInstance.hide();
      }
    });
  });
}

/* =========================
   HELPERS
========================= */
function findLivestock(id) {
  return livestockData.find((item) => Number(item.id) === Number(id));
}

function formatCurrency(value) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
    maximumFractionDigits: 0
  }).format(value || 0);
}

function setText(id, value) {
  const element = document.getElementById(id);

  if (element) {
    element.textContent = value;
  }
}

function showToast(message) {
  const toastMessage = document.getElementById("toastMessage");

  if (toastMessage) {
    toastMessage.textContent = message;
  }

  if (prototypeToast) {
    prototypeToast.show();
  }
}

function escapeHTML(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}