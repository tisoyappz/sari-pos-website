/* ============================================================
   Sari POS — Interactive Browser Simulator & Guided Demos
   Zero dependencies, 100% client-side vanilla JavaScript
   ============================================================ */

(function () {
  const viewport = document.getElementById("simViewport");
  if (!viewport) return;

  const modalBackdrop = document.getElementById("simModalBackdrop");
  const modalContent = document.getElementById("simModalContent");
  const toastEl = document.getElementById("simToast");

  const missionBadgeEl = document.getElementById("missionBadge");
  const missionTitleEl = document.getElementById("missionTitle");
  const missionDescEl = document.getElementById("missionDesc");
  const missionStepsEl = document.getElementById("missionStepsList");
  const missionProgressEl = document.getElementById("missionProgressPill");
  const missionTipEl = document.getElementById("missionTip");
  const autoStepBtn = document.getElementById("autoStepBtn");
  const resetDemoBtn = document.getElementById("resetDemoBtn");

  const telemetrySalesEl = document.getElementById("telemetrySales");
  const telemetryCreditEl = document.getElementById("telemetryCredit");
  const telemetryItemsEl = document.getElementById("telemetryItems");

  let toastTimer = null;

  function formatPeso(amount) {
    return "₱" + Number(amount || 0).toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getInitialData() {
    return {
      activeTab: "order",
      searchQuery: "",
      activeCategory: "All",
      invFilter: "all",
      creditFilter: "unpaid",
      cart: {},
      discount: 0,
      modal: null,
      items: [
        { id: "rice", name: "Regular Milled Rice (1/4 kg)", category: "Essentials", price: 14, unit: "1/4 kg", stock: 59, emoji: "🍚", barcode: "4800011000012", sold: 15 },
        { id: "coffee31", name: "Coffee 3-in-1 (20g)", category: "Drinks", price: 12, unit: "sachet", stock: 48, emoji: "☕", barcode: "4800361390812", sold: 11 },
        { id: "chocomalt", name: "Chocolate Malt Drink (24g)", category: "Drinks", price: 12, unit: "sachet", stock: 35, emoji: "🥛", barcode: "4800361390836", sold: 10 },
        { id: "egg", name: "Fresh Egg (Medium)", category: "Essentials", price: 8, unit: "pc", stock: 3, emoji: "🥚", barcode: "4800011000088", sold: 8 },
        { id: "sardines", name: "Sardines in Tomato (155g)", category: "Canned", price: 22, unit: "can", stock: 18, emoji: "🥫", barcode: "4800049720115", sold: 6 },
        { id: "noodles", name: "Instant Noodles, Chicken (55g)", category: "Noodles", price: 15, unit: "pack", stock: 42, emoji: "🍜", barcode: "4807770270017", sold: 5 },
        { id: "cola", name: "Cola Bottle (290ml)", category: "Drinks", price: 20, unit: "bottle", stock: 24, emoji: "🥤", barcode: "4801981110117", sold: 4 },
        { id: "milktea", name: "Iced Milk Tea (16oz)", category: "Drinks", price: 65, unit: "cup", stock: 18, emoji: "🧋", barcode: "4800361390829", sold: 3 },
        { id: "blackcoffee", name: "Black Coffee Sachet", category: "Drinks", price: 10, unit: "sachet", stock: 4, emoji: "🫘", barcode: "4800361390899", sold: 2 }
      ],
      transactions: [
        {
          id: "TXN-122626-0002",
          time: "11:26 AM",
          total: 450,
          discount: 0,
          payments: [{ method: "Credit", amount: 450, note: "Elena Reyes" }],
          items: [
            { name: "Regular Milled Rice (1/4 kg)", qty: 15, price: 14 },
            { name: "Sardines in Tomato (155g)", qty: 6, price: 22 },
            { name: "Instant Noodles, Chicken (55g)", qty: 7, price: 15 },
            { name: "Egg (Medium)", qty: 1, price: 3 }
          ]
        },
        {
          id: "TXN-122626-0001",
          time: "10:21 AM",
          total: 164,
          discount: 0,
          payments: [{ method: "Cash", amount: 200, change: 36 }],
          items: [
            { name: "Iced Milk Tea (16oz)", qty: 2, price: 65 },
            { name: "Coffee 3-in-1 (20g)", qty: 2, price: 12 },
            { name: "Black Coffee Sachet", qty: 1, price: 10 }
          ]
        }
      ],
      creditors: [
        {
          id: "c1",
          name: "Maria Santos",
          phone: "0917 412 8821",
          note: "Neighbor across the street",
          balance: 1200,
          history: [{ type: "charge", amount: 1200, label: "Weekly groceries", time: "Yesterday" }]
        },
        {
          id: "c2",
          name: "Juan Dela Cruz",
          phone: "0918 552 1094",
          note: "Pays every Friday",
          balance: 850,
          history: [{ type: "charge", amount: 850, label: "Rice & canned goods", time: "2 days ago" }]
        },
        {
          id: "c3",
          name: "Mark Mendoza",
          phone: "0995 771 2309",
          note: "",
          balance: 600,
          history: [{ type: "charge", amount: 600, label: "Drinks & snacks", time: "3 days ago" }]
        },
        {
          id: "c4",
          name: "Elena Reyes",
          phone: "0926 309 4412",
          note: "Suki",
          balance: 450,
          history: [{ type: "charge", amount: 450, label: "TXN-122626-0002", time: "11:26 AM" }]
        },
        {
          id: "c5",
          name: "Lola Nena Cruz",
          phone: "0917 880 1122",
          note: "Always settled on time",
          balance: 0,
          history: [{ type: "payment", amount: 320, label: "Paid in full (Cash)", time: "Yesterday" }]
        }
      ],
      txnCounter: 3,
      // Guided demo mission state
      activeMission: "cash",
      progress: {
        cash: [false, false, false, false],
        barcode: [false, false, false, false],
        credit: [false, false, false, false],
        inventory: [false, false, false, false]
      },
      paymentDraft: {
        method: "Cash",
        cashTendered: "",
        proofAttached: false,
        creditorId: "c1",
        splitMethod1: "Cash",
        splitAmount1: "",
        splitMethod2: "GCash"
      }
    };
  }

  let state = getInitialData();

  const MISSIONS = {
    cash: {
      badge: "GUIDED DEMO 1",
      title: "Take a Fast Cash Order",
      desc: "Ring up everyday sari-sari items, compute instant change, and issue a clean digital receipt.",
      tip: "Best-selling items automatically rise to the top of the Order screen so cashiers tap faster during rush hour.",
      steps: [
        "Tap any 2 products on the Order grid to add them to the basket.",
        "Tap the white Pay button on the blue basket bar.",
        "Pick Cash and enter a bill (like ₱50 or ₱100) to see instant change.",
        "Tap Complete Payment to view the digital receipt and deduct stock."
      ]
    },
    barcode: {
      badge: "GUIDED DEMO 2",
      title: "Scan Barcode & Digital / Split Pay",
      desc: "Use the offline camera barcode scanner and complete a GCash, Maya, or Split Payment.",
      tip: "Sari POS runs ML Kit barcode scanning 100% on-device—unlimited scans even with zero internet connection.",
      steps: [
        "Tap the blue Barcode Scanner icon next to the search bar.",
        "Tap a product barcode inside the viewfinder to scan it into your basket.",
        "Tap Pay and switch the payment method to GCash or Split Payment.",
        "Complete the payment to log the digital transaction and receipt."
      ]
    },
    credit: {
      badge: "GUIDED DEMO 3",
      title: "Record Utang (Credit) & Collect Payment",
      desc: "Charge an order to a suki's account, then record a partial or full payment in the Credit tab.",
      tip: "Every Credit checkout automatically increases that customer's balance and logs the transaction ID in their history.",
      steps: [
        "Add at least 1 item on the Order tab and tap Pay.",
        "Choose Credit, pick a customer (e.g., Maria Santos), and complete the order.",
        "Open the Credit tab at the bottom navigation bar.",
        "Tap any customer with a balance and record a payment via Make Payment."
      ]
    },
    inventory: {
      badge: "GUIDED DEMO 4",
      title: "Add a New Item & Restock Inventory",
      desc: "Add a new store product, restock low-stock items, and watch them appear immediately on the Order counter.",
      tip: "Low-stock items turn warm amber automatically so you know what to restock before running out.",
      steps: [
        "Tap Inventory at the bottom navigation bar.",
        "Tap + Item in the top right to open the new product form.",
        "Save a new item (e.g., SkyFlakes Crackers ₱8) into your catalog.",
        "Tap + Stock to add new delivery units to a low-stock item like Fresh Egg."
      ]
    }
  };

  function showToast(message) {
    toastEl.textContent = message;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2600);
  }

  function markStep(missionKey, stepIndex) {
    if (!state.progress[missionKey]) return;
    if (!state.progress[missionKey][stepIndex]) {
      state.progress[missionKey][stepIndex] = true;
      const allDone = state.progress[missionKey].every(Boolean);
      if (allDone && state.activeMission === missionKey) {
        showToast("🎉 Demo complete! Try another mission or explore freely.");
      }
    }
  }

  function getCurrentStepIndex() {
    const arr = state.progress[state.activeMission];
    const idx = arr.findIndex((done) => !done);
    return idx === -1 ? arr.length : idx;
  }

  function getCartEntries() {
    return Object.entries(state.cart)
      .map(([id, qty]) => {
        const item = state.items.find((i) => i.id === id);
        return item && qty > 0 ? { item, qty } : null;
      })
      .filter(Boolean);
  }

  function getCartCount() {
    return getCartEntries().reduce((sum, e) => sum + e.qty, 0);
  }

  function getCartSubtotal() {
    return getCartEntries().reduce((sum, e) => sum + e.item.price * e.qty, 0);
  }

  function getCartTotal() {
    return Math.max(0, getCartSubtotal() - (Number(state.discount) || 0));
  }

  function addItemToCart(itemId, fromScanner = false) {
    const item = state.items.find((i) => i.id === itemId);
    if (!item) return;
    const current = state.cart[itemId] || 0;
    if (current >= item.stock) {
      showToast(`Only ${item.stock} ${item.unit} left in stock.`);
      return;
    }
    state.cart[itemId] = current + 1;
    const totalCount = getCartCount();
    if (totalCount >= 2) markStep("cash", 0);
    if (totalCount >= 1) markStep("credit", 0);
    if (fromScanner) {
      markStep("barcode", 1);
      showToast(`Scanned: ${item.name} (+1)`);
    }
    renderAll();
  }

  function openPaymentModal() {
    if (getCartCount() === 0) {
      showToast("Add at least 1 item to your basket first.");
      return;
    }
    const total = getCartTotal();
    state.paymentDraft = {
      method: state.activeMission === "credit" ? "Credit" : state.activeMission === "barcode" ? "GCash" : "Cash",
      cashTendered: String(Math.ceil(total / 10) * 10 || total),
      proofAttached: false,
      creditorId: state.creditors[0]?.id || "",
      splitMethod1: "Cash",
      splitAmount1: String(Math.floor(total / 2)),
      splitMethod2: "GCash"
    };
    state.modal = { type: "payment" };
    markStep("cash", 1);
    if (state.paymentDraft.method === "GCash") markStep("barcode", 2);
    renderAll();
  }

  function completeCheckout() {
    const entries = getCartEntries();
    if (entries.length === 0) return;

    const total = getCartTotal();
    const draft = state.paymentDraft;
    let payments = [];

    if (draft.method === "Cash") {
      const tendered = Number(draft.cashTendered) || 0;
      if (tendered < total) {
        showToast("Cash tendered must be at least " + formatPeso(total));
        return;
      }
      payments = [{ method: "Cash", amount: tendered, change: tendered - total }];
      markStep("cash", 2);
      markStep("cash", 3);
    } else if (draft.method === "GCash" || draft.method === "Maya" || draft.method === "Bank") {
      payments = [{ method: draft.method, amount: total, proof: draft.proofAttached }];
      markStep("barcode", 2);
      markStep("barcode", 3);
    } else if (draft.method === "Credit") {
      const creditor = state.creditors.find((c) => c.id === draft.creditorId);
      if (!creditor) {
        showToast("Please select a creditor.");
        return;
      }
      const txnIdPreview = "TXN-122626-" + String(state.txnCounter).padStart(4, "0");
      creditor.balance += total;
      creditor.history.unshift({
        type: "charge",
        amount: total,
        label: txnIdPreview,
        time: "Just now"
      });
      payments = [{ method: "Credit", amount: total, note: creditor.name }];
      markStep("credit", 1);
    } else if (draft.method === "Split") {
      const amt1 = Math.max(0, Math.min(total, Number(draft.splitAmount1) || 0));
      const amt2 = Math.max(0, total - amt1);
      if (amt1 <= 0 || amt2 <= 0) {
        showToast("Enter a split amount between ₱1 and " + formatPeso(total - 1));
        return;
      }
      payments = [
        { method: draft.splitMethod1, amount: amt1 },
        { method: draft.splitMethod2, amount: amt2 }
      ];
      if (draft.splitMethod2 === "Credit") {
        const creditor = state.creditors.find((c) => c.id === draft.creditorId);
        if (creditor) {
          creditor.balance += amt2;
          creditor.history.unshift({
            type: "charge",
            amount: amt2,
            label: "Split order credit",
            time: "Just now"
          });
          payments[1].note = creditor.name;
          markStep("credit", 1);
        }
      }
      markStep("barcode", 2);
      markStep("barcode", 3);
    }

    // Deduct stock & update sold counts
    entries.forEach(({ item, qty }) => {
      item.stock = Math.max(0, item.stock - qty);
      item.sold += qty;
    });

    const txnId = "TXN-122626-" + String(state.txnCounter++).padStart(4, "0");
    const nowStr = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

    const txn = {
      id: txnId,
      time: nowStr,
      total,
      discount: Number(state.discount) || 0,
      payments,
      items: entries.map(({ item, qty }) => ({
        name: item.name,
        qty,
        price: item.price
      }))
    };

    state.transactions.unshift(txn);
    state.cart = {};
    state.discount = 0;
    state.modal = { type: "receipt", txn };
    showToast(`Order ${txnId} completed!`);
    renderAll();
  }

  /* ---------- Coach-Mark Target Helper ---------- */
  function shouldHighlight(targetKey) {
    const step = getCurrentStepIndex();
    const m = state.activeMission;
    if (m === "cash") {
      if (step === 0 && targetKey === "item-card") return true;
      if (step === 1 && targetKey === "pay-btn") return true;
      if (step === 2 && targetKey === "quick-bill") return true;
      if (step === 3 && targetKey === "complete-pay") return true;
    }
    if (m === "barcode") {
      if (step === 0 && targetKey === "scan-btn") return true;
      if (step === 1 && targetKey === "scan-sample") return true;
      if (step === 2 && (targetKey === "pay-btn" || targetKey === "pay-digital")) return true;
      if (step === 3 && targetKey === "complete-pay") return true;
    }
    if (m === "credit") {
      if (step === 0 && (targetKey === "item-card" || targetKey === "pay-btn")) return true;
      if (step === 1 && (targetKey === "pay-credit" || targetKey === "complete-pay")) return true;
      if (step === 2 && targetKey === "nav-credit") return true;
      if (step === 3 && (targetKey === "creditor-row" || targetKey === "make-payment-btn")) return true;
    }
    if (m === "inventory") {
      if (step === 0 && targetKey === "nav-inventory") return true;
      if (step === 1 && targetKey === "add-item-btn") return true;
      if (step === 2 && targetKey === "save-item-btn") return true;
      if (step === 3 && (targetKey === "add-stock-btn" || targetKey === "save-stock-btn")) return true;
    }
    return false;
  }

  /* ---------- Render Mission Panel & Telemetry ---------- */
  function renderMissionPanel() {
    const mission = MISSIONS[state.activeMission];
    const progressArr = state.progress[state.activeMission];
    const completedCount = progressArr.filter(Boolean).length;
    const currentStep = getCurrentStepIndex();

    missionBadgeEl.textContent = mission.badge;
    missionTitleEl.textContent = mission.title;
    missionDescEl.textContent = mission.desc;
    missionTipEl.innerHTML = `<strong>How it helps:</strong> ${escapeHtml(mission.tip)}`;

    missionProgressEl.textContent =
      completedCount === mission.steps.length
        ? "✓ Complete"
        : `${completedCount} / ${mission.steps.length} steps`;
    missionProgressEl.classList.toggle("complete", completedCount === mission.steps.length);

    missionStepsEl.innerHTML = mission.steps
      .map((text, idx) => {
        const isDone = progressArr[idx];
        const isCurrent = idx === currentStep;
        const cls = isDone ? "done" : isCurrent ? "current" : "";
        return `
          <li class="mission-step ${cls}">
            <span class="step-bullet">${isDone ? "✓" : idx + 1}</span>
            <span>${escapeHtml(text)}</span>
          </li>
        `;
      })
      .join("");

    document.querySelectorAll(".mission-tab").forEach((tab) => {
      const active = tab.dataset.mission === state.activeMission;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    autoStepBtn.textContent =
      completedCount === mission.steps.length ? "▶ Replay This Demo" : "✨ Show Next Step";

    // Update live telemetry
    const totalSales = state.transactions.reduce((sum, t) => sum + t.total, 0);
    const totalReceivable = state.creditors.reduce((sum, c) => sum + c.balance, 0);
    telemetrySalesEl.textContent = formatPeso(totalSales);
    telemetryCreditEl.textContent = formatPeso(totalReceivable);
    telemetryItemsEl.textContent = `${state.items.length} items`;
  }

  /* ---------- Render Phone Screens ---------- */
  function renderOrderScreen() {
    const categories = ["All", ...new Set(state.items.map((i) => i.category))];
    const q = state.searchQuery.trim().toLowerCase();

    const filtered = state.items
      .filter((item) => {
        const catOk = state.activeCategory === "All" || item.category === state.activeCategory;
        const qOk =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.barcode.includes(q);
        return catOk && qOk;
      })
      .sort((a, b) => b.sold - a.sold);

    const cartCount = getCartCount();
    const cartTotal = getCartTotal();

    viewport.innerHTML = `
      <div class="sim-search-row">
        <input
          class="sim-search-input"
          id="simSearchInput"
          type="search"
          placeholder="Search name or barcode"
          value="${escapeHtml(state.searchQuery)}"
          aria-label="Search products"
        />
        <button
          class="sim-scan-btn ${shouldHighlight("scan-btn") ? "coach-highlight" : ""}"
          id="simScanBtn"
          type="button"
          title="Open Offline Barcode Scanner"
          aria-label="Scan barcode"
        >📷</button>
      </div>

      <div class="sim-chips">
        ${categories
          .map(
            (cat) => `
          <button
            class="sim-chip ${state.activeCategory === cat ? "active" : ""}"
            data-cat="${escapeHtml(cat)}"
            type="button"
          >${escapeHtml(cat)}</button>
        `
          )
          .join("")}
      </div>

      <div class="sim-item-grid">
        ${filtered
          .map((item, idx) => {
            const qty = state.cart[item.id] || 0;
            const out = item.stock <= 0;
            const low = item.stock > 0 && item.stock <= 5;
            const highlightCard = idx === 0 && shouldHighlight("item-card") && cartCount < 2;
            return `
            <button
              class="sim-item-card ${qty > 0 ? "in-cart" : ""} ${out ? "out-of-stock" : ""} ${highlightCard ? "coach-highlight" : ""}"
              data-add-item="${escapeHtml(item.id)}"
              type="button"
              ${out ? "disabled" : ""}
            >
              <span class="sim-item-badge">${qty > 0 ? qty : "+"}</span>
              <div class="sim-item-thumb">${item.emoji}</div>
              <div class="sim-item-name">${escapeHtml(item.name)}</div>
              <div class="sim-item-price">${formatPeso(item.price)}</div>
              <div class="sim-item-stock ${out ? "out" : low ? "low" : ""}">
                ${out ? "Out of stock" : `${item.stock} ${escapeHtml(item.unit)} left`}
              </div>
            </button>
          `;
          })
          .join("")}
      </div>

      ${
        cartCount > 0
          ? `
        <div class="sim-basket-bar">
          <div class="sim-basket-info">
            <small>${cartCount} item${cartCount > 1 ? "s" : ""} in basket</small>
            <strong>${formatPeso(cartTotal)}</strong>
          </div>
          <div class="sim-basket-actions">
            <button class="sim-pill-btn secondary" id="simOpenBasketBtn" type="button">Basket</button>
            <button
              class="sim-pill-btn white ${shouldHighlight("pay-btn") ? "coach-highlight" : ""}"
              id="simOpenPayBtn"
              type="button"
            >Pay</button>
          </div>
        </div>
      `
          : ""
      }
    `;

    // Bind order events
    const searchInput = document.getElementById("simSearchInput");
    searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderOrderScreen();
      const restored = document.getElementById("simSearchInput");
      if (restored) {
        restored.focus();
        restored.setSelectionRange(restored.value.length, restored.value.length);
      }
    });

    document.getElementById("simScanBtn").addEventListener("click", () => {
      markStep("barcode", 0);
      state.modal = { type: "scanner" };
      renderAll();
    });

    viewport.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeCategory = btn.dataset.cat;
        renderOrderScreen();
      });
    });

    viewport.querySelectorAll("[data-add-item]").forEach((btn) => {
      btn.addEventListener("click", () => addItemToCart(btn.dataset.addItem));
    });

    const basketBtn = document.getElementById("simOpenBasketBtn");
    if (basketBtn) {
      basketBtn.addEventListener("click", () => {
        state.modal = { type: "basket" };
        renderAll();
      });
    }

    const payBtn = document.getElementById("simOpenPayBtn");
    if (payBtn) {
      payBtn.addEventListener("click", openPaymentModal);
    }
  }

  function renderInventoryScreen() {
    const availableCount = state.items.filter((i) => i.stock > 5).length;
    const lowCount = state.items.filter((i) => i.stock > 0 && i.stock <= 5).length;
    const outCount = state.items.filter((i) => i.stock <= 0).length;

    const list = state.items.filter((i) => {
      if (state.invFilter === "low") return i.stock > 0 && i.stock <= 5;
      if (state.invFilter === "out") return i.stock <= 0;
      return true;
    });

    viewport.innerHTML = `
      <div class="sim-header-row">
        <h3 class="sim-screen-title">Items</h3>
        <div class="sim-mini-actions">
          <button class="sim-mini-btn ${shouldHighlight("add-stock-btn") ? "coach-highlight" : ""}" id="simAddStockBtn" type="button">+ Stock</button>
          <button class="sim-mini-btn primary ${shouldHighlight("add-item-btn") ? "coach-highlight" : ""}" id="simAddItemBtn" type="button">+ Item</button>
        </div>
      </div>

      <div class="sim-chips">
        <button class="sim-chip ${state.invFilter === "all" ? "active" : ""}" data-inv-filter="all" type="button">All (${state.items.length})</button>
        <button class="sim-chip ${state.invFilter === "low" ? "active" : ""}" data-inv-filter="low" type="button">Low stock (${lowCount})</button>
        <button class="sim-chip ${state.invFilter === "out" ? "active" : ""}" data-inv-filter="out" type="button">Unavailable (${outCount})</button>
      </div>

      <div class="sim-list">
        ${list
          .map((item) => {
            const pillClass = item.stock <= 0 ? "out" : item.stock <= 5 ? "low" : "";
            return `
            <div class="sim-list-row">
              <div>
                <div class="sim-row-title">${item.emoji} ${escapeHtml(item.name)}</div>
                <div class="sim-row-sub">${escapeHtml(item.category)} &bull; ${formatPeso(item.price)} / ${escapeHtml(item.unit)}</div>
              </div>
              <span class="sim-stock-pill ${pillClass}">${item.stock} ${escapeHtml(item.unit)}</span>
            </div>
          `;
          })
          .join("")}
      </div>
    `;

    document.getElementById("simAddItemBtn").addEventListener("click", () => {
      markStep("inventory", 1);
      state.modal = { type: "addItem" };
      renderAll();
    });

    document.getElementById("simAddStockBtn").addEventListener("click", () => {
      state.modal = { type: "addStock" };
      renderAll();
    });

    viewport.querySelectorAll("[data-inv-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.invFilter = btn.dataset.invFilter;
        renderInventoryScreen();
      });
    });
  }

  function renderTransactionsScreen() {
    const totals = { Cash: 0, GCash: 0, Maya: 0, Bank: 0, Credit: 0 };
    let grandTotal = 0;

    state.transactions.forEach((txn) => {
      grandTotal += txn.total;
      txn.payments.forEach((p) => {
        const net = p.method === "Cash" ? p.amount - (p.change || 0) : p.amount;
        if (totals[p.method] !== undefined) totals[p.method] += net;
      });
    });

    const topMovers = [...state.items].sort((a, b) => b.sold - a.sold).slice(0, 4);

    viewport.innerHTML = `
      <div class="sim-header-row">
        <h3 class="sim-screen-title">Sales &amp; Reports</h3>
        <span class="sim-mini-btn">Today</span>
      </div>

      <div class="sim-summary-card">
        <div class="sim-row-sub">Total sales today</div>
        <div class="sim-big-amount">${formatPeso(grandTotal)}</div>
        <div class="sim-breakdown-grid">
          <div class="sim-breakdown-item"><span>Cash</span><strong>${formatPeso(totals.Cash)}</strong></div>
          <div class="sim-breakdown-item"><span>GCash</span><strong>${formatPeso(totals.GCash)}</strong></div>
          <div class="sim-breakdown-item"><span>Maya</span><strong>${formatPeso(totals.Maya)}</strong></div>
          <div class="sim-breakdown-item"><span>Credit</span><strong>${formatPeso(totals.Credit)}</strong></div>
        </div>
      </div>

      <div class="sim-summary-card">
        <div class="sim-row-title" style="margin-bottom: 6px;">📈 Fast-Moving Items</div>
        ${topMovers
          .map(
            (i) => `
          <div class="sim-breakdown-item" style="margin-bottom: 3px;">
            <span>${i.emoji} ${escapeHtml(i.name)}</span>
            <strong>${i.sold} sold</strong>
          </div>
        `
          )
          .join("")}
      </div>

      <div class="sim-row-sub" style="margin: 8px 2px 6px; font-weight: 700;">RECENT TRANSACTIONS (tap to view receipt)</div>
      <div class="sim-list">
        ${state.transactions
          .map(
            (txn, idx) => `
          <div class="sim-list-row clickable" data-open-txn="${idx}">
            <div>
              <div class="sim-row-title">${escapeHtml(txn.id)}</div>
              <div class="sim-row-sub">${escapeHtml(txn.time)} &bull; ${txn.payments.map((p) => p.method).join(" + ")}</div>
            </div>
            <strong>${formatPeso(txn.total)} ›</strong>
          </div>
        `
          )
          .join("")}
      </div>
    `;

    viewport.querySelectorAll("[data-open-txn]").forEach((row) => {
      row.addEventListener("click", () => {
        const txn = state.transactions[Number(row.dataset.openTxn)];
        if (txn) {
          state.modal = { type: "receipt", txn };
          renderAll();
        }
      });
    });
  }

  function renderCreditScreen() {
    const unpaid = state.creditors.filter((c) => c.balance > 0);
    const paid = state.creditors.filter((c) => c.balance <= 0);
    const totalReceivable = unpaid.reduce((sum, c) => sum + c.balance, 0);
    const visible = state.creditFilter === "paid" ? paid : unpaid;

    viewport.innerHTML = `
      <div class="sim-header-row">
        <h3 class="sim-screen-title">Credit List</h3>
        <button class="sim-mini-btn primary" id="simAddCreditorBtn" type="button">+ Add</button>
      </div>

      <div class="sim-credit-banner">
        <div>
          <div class="sim-row-sub">Total receivable</div>
          <div class="sim-row-title">${unpaid.length} unpaid &bull; ${paid.length} paid</div>
        </div>
        <strong>${formatPeso(totalReceivable)}</strong>
      </div>

      <div class="sim-chips">
        <button class="sim-chip ${state.creditFilter === "unpaid" ? "active" : ""}" data-cfilter="unpaid" type="button">Unpaid (${unpaid.length})</button>
        <button class="sim-chip ${state.creditFilter === "paid" ? "active" : ""}" data-cfilter="paid" type="button">Paid (${paid.length})</button>
      </div>

      <div class="sim-list">
        ${visible
          .map(
            (c, idx) => `
          <div class="sim-list-row clickable ${idx === 0 && c.balance > 0 && shouldHighlight("creditor-row") ? "coach-highlight" : ""}" data-open-creditor="${escapeHtml(c.id)}">
            <div>
              <div class="sim-row-title">${escapeHtml(c.name)}</div>
              <div class="sim-row-sub">${escapeHtml(c.phone || "No phone")}${c.note ? " &bull; " + escapeHtml(c.note) : ""}</div>
            </div>
            <strong style="color: ${c.balance > 0 ? "var(--primary)" : "var(--success)"};">
              ${c.balance > 0 ? formatPeso(c.balance) : "Paid ✓"}
            </strong>
          </div>
        `
          )
          .join("")}
      </div>
    `;

    document.getElementById("simAddCreditorBtn").addEventListener("click", () => {
      state.modal = { type: "addCreditor" };
      renderAll();
    });

    viewport.querySelectorAll("[data-cfilter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.creditFilter = btn.dataset.cfilter;
        renderCreditScreen();
      });
    });

    viewport.querySelectorAll("[data-open-creditor]").forEach((row) => {
      row.addEventListener("click", () => {
        state.modal = { type: "creditorDetail", creditorId: row.dataset.openCreditor };
        renderAll();
      });
    });
  }

  /* ---------- Render Modals ---------- */
  function renderModal() {
    if (!state.modal) {
      modalBackdrop.hidden = true;
      modalContent.innerHTML = "";
      return;
    }

    modalBackdrop.hidden = false;
    const m = state.modal;

    if (m.type === "scanner") {
      const scanSamples = [state.items[6], state.items[1], state.items[5]].filter(Boolean);
      modalContent.innerHTML = `
        <div class="sim-modal-head">
          <h4>📷 Offline Barcode Scanner</h4>
          <button class="sim-close-btn" data-close-modal type="button">✕</button>
        </div>
        <div class="scanner-viewfinder">
          <div class="scanner-laser"></div>
          <div style="font-size: 1.5rem; margin-bottom: 4px;">▌│█║▌║▌║</div>
          <div style="font-size: 0.74rem; opacity: 0.9;">ML Kit On-Device Scanner Ready</div>
        </div>
        <div class="sim-row-sub" style="margin-bottom: 8px; font-weight: 700;">TAP A BARCODE BELOW TO SIMULATE SCANNING:</div>
        <div class="sim-list">
          ${scanSamples
            .map(
              (item, idx) => `
            <button class="sim-list-row clickable ${idx === 0 && shouldHighlight("scan-sample") ? "coach-highlight" : ""}" data-scan-item="${escapeHtml(item.id)}" type="button" style="width:100%; text-align:left; font-family:inherit;">
              <div>
                <div class="sim-row-title">${item.emoji} ${escapeHtml(item.name)}</div>
                <div class="sim-row-sub">Barcode: ${escapeHtml(item.barcode)}</div>
              </div>
              <strong style="color: var(--primary);">${formatPeso(item.price)}</strong>
            </button>
          `
            )
            .join("")}
        </div>
      `;

      modalContent.querySelectorAll("[data-scan-item]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.modal = null;
          addItemToCart(btn.dataset.scanItem, true);
        });
      });
    } else if (m.type === "basket") {
      const entries = getCartEntries();
      const subtotal = getCartSubtotal();
      const total = getCartTotal();
      modalContent.innerHTML = `
        <div class="sim-modal-head">
          <h4>🛍️ Basket (${getCartCount()} items)</h4>
          <button class="sim-close-btn" data-close-modal type="button">✕</button>
        </div>
        <div class="sim-list" style="margin-bottom: 12px;">
          ${entries
            .map(
              ({ item, qty }) => `
            <div class="sim-list-row">
              <div>
                <div class="sim-row-title">${item.emoji} ${escapeHtml(item.name)}</div>
                <div class="sim-row-sub">${formatPeso(item.price)} each</div>
              </div>
              <div style="display:flex; align-items:center; gap:6px;">
                <button class="sim-mini-btn" data-qty-dec="${escapeHtml(item.id)}" type="button">−</button>
                <strong>${qty}</strong>
                <button class="sim-mini-btn" data-qty-inc="${escapeHtml(item.id)}" type="button">+</button>
              </div>
            </div>
          `
            )
            .join("")}
        </div>
        <div class="sim-field">
          <label for="simDiscountInput">Optional Discount (₱)</label>
          <input class="sim-input" id="simDiscountInput" type="number" min="0" max="${subtotal}" value="${state.discount}" />
        </div>
        <div class="sim-change-box" style="background: var(--sky-tint); color: var(--on-sky-tint);">
          <span>Total Due</span>
          <span id="simBasketTotalDue">${formatPeso(total)}</span>
        </div>
        <button class="btn btn-primary btn-block" id="simBasketToPay" type="button">Proceed to Payment</button>
      `;

      modalContent.querySelectorAll("[data-qty-dec]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.qtyDec;
          state.cart[id] = Math.max(0, (state.cart[id] || 0) - 1);
          if (state.cart[id] === 0) delete state.cart[id];
          if (getCartCount() === 0) state.modal = null;
          renderAll();
        });
      });

      modalContent.querySelectorAll("[data-qty-inc]").forEach((btn) => {
        btn.addEventListener("click", () => addItemToCart(btn.dataset.qtyInc));
      });

      document.getElementById("simDiscountInput").addEventListener("input", (e) => {
        state.discount = Math.max(0, Math.min(subtotal, Number(e.target.value) || 0));
        const dueEl = document.getElementById("simBasketTotalDue");
        if (dueEl) dueEl.textContent = formatPeso(getCartTotal());
      });

      document.getElementById("simBasketToPay").addEventListener("click", openPaymentModal);
    } else if (m.type === "payment") {
      const total = getCartTotal();
      const d = state.paymentDraft;
      const methods = ["Cash", "GCash", "Maya", "Bank", "Credit", "Split"];
      const tendered = Number(d.cashTendered) || 0;
      const change = Math.max(0, tendered - total);

      let methodDetails = "";
      if (d.method === "Cash") {
        const bills = [total, 20, 50, 100, 200, 500].filter((v, idx, a) => v >= total && a.indexOf(v) === idx).slice(0, 4);
        methodDetails = `
          <div class="sim-field">
            <label for="simCashInput">Cash Received (₱)</label>
            <input class="sim-input" id="simCashInput" type="number" min="0" value="${escapeHtml(d.cashTendered)}" />
            <div class="sim-quick-bills">
              ${bills
                .map(
                  (bill, idx) => `
                <button class="sim-bill-btn ${idx === 1 && shouldHighlight("quick-bill") ? "coach-highlight" : ""}" data-bill="${bill}" type="button">
                  ${bill === total ? "Exact" : "₱" + bill}
                </button>
              `
                )
                .join("")}
            </div>
          </div>
          <div class="sim-change-box">
            <span>Change</span>
            <span id="simChangeAmount">${formatPeso(change)}</span>
          </div>
        `;
      } else if (d.method === "GCash" || d.method === "Maya" || d.method === "Bank") {
        methodDetails = `
          <div class="sim-field">
            <label>Payment Proof (Optional Screenshot / Photo)</label>
            <button class="btn btn-secondary btn-sm btn-block" id="simAttachProofBtn" type="button">
              ${d.proofAttached ? "✓ Proof Photo Attached (GCash_Ref_8421.jpg)" : "📎 Attach Payment Proof Screenshot"}
            </button>
          </div>
        `;
      } else if (d.method === "Credit") {
        methodDetails = `
          <div class="sim-field">
            <label for="simCreditorSelect">Select Customer (Utang)</label>
            <select class="sim-select" id="simCreditorSelect">
              ${state.creditors
                .map(
                  (c) => `
                <option value="${escapeHtml(c.id)}" ${d.creditorId === c.id ? "selected" : ""}>
                  ${escapeHtml(c.name)} (Bal: ${formatPeso(c.balance)})
                </option>
              `
                )
                .join("")}
            </select>
          </div>
        `;
      } else if (d.method === "Split") {
        const amt1 = Math.max(0, Math.min(total, Number(d.splitAmount1) || 0));
        const amt2 = Math.max(0, total - amt1);
        methodDetails = `
          <div class="sim-field">
            <label>1st Payment: ${escapeHtml(d.splitMethod1)} Amount (₱)</label>
            <input class="sim-input" id="simSplitAmt1" type="number" min="1" max="${total}" value="${amt1}" />
          </div>
          <div class="sim-field">
            <label for="simSplitMethod2">2nd Payment (<span id="simSplitAmt2Label">${formatPeso(amt2)}</span>) via:</label>
            <select class="sim-select" id="simSplitMethod2">
              ${["GCash", "Maya", "Credit", "Bank"]
                .map((opt) => `<option value="${opt}" ${d.splitMethod2 === opt ? "selected" : ""}>${opt}</option>`)
                .join("")}
            </select>
          </div>
        `;
      }

      modalContent.innerHTML = `
        <div class="sim-modal-head">
          <h4>Payment &bull; ${formatPeso(total)}</h4>
          <button class="sim-close-btn" data-close-modal type="button">✕</button>
        </div>
        <div class="sim-pay-methods">
          ${methods
            .map((method) => {
              const hl =
                ((method === "GCash" || method === "Split") && shouldHighlight("pay-digital")) ||
                (method === "Credit" && shouldHighlight("pay-credit"));
              return `
              <button class="sim-pay-btn ${d.method === method ? "active" : ""} ${hl ? "coach-highlight" : ""}" data-pay-method="${method}" type="button">
                ${method}
              </button>
            `;
            })
            .join("")}
        </div>
        ${methodDetails}
        <button class="btn btn-primary btn-block ${shouldHighlight("complete-pay") ? "coach-highlight" : ""}" id="simCompletePayBtn" type="button">
          Complete Payment
        </button>
      `;

      modalContent.querySelectorAll("[data-pay-method]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.paymentDraft.method = btn.dataset.payMethod;
          if (state.paymentDraft.method === "GCash" || state.paymentDraft.method === "Split") {
            markStep("barcode", 2);
          }
          renderAll();
        });
      });

      const cashInput = document.getElementById("simCashInput");
      if (cashInput) {
        cashInput.addEventListener("input", (e) => {
          state.paymentDraft.cashTendered = e.target.value;
          const nextChange = Math.max(0, (Number(e.target.value) || 0) - total);
          const changeEl = document.getElementById("simChangeAmount");
          if (changeEl) changeEl.textContent = formatPeso(nextChange);
          markStep("cash", 2);
          renderMissionPanel();
        });
      }

      modalContent.querySelectorAll("[data-bill]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.paymentDraft.cashTendered = btn.dataset.bill;
          markStep("cash", 2);
          renderAll();
        });
      });

      const proofBtn = document.getElementById("simAttachProofBtn");
      if (proofBtn) {
        proofBtn.addEventListener("click", () => {
          state.paymentDraft.proofAttached = !state.paymentDraft.proofAttached;
          renderModal();
        });
      }

      const credSelect = document.getElementById("simCreditorSelect");
      if (credSelect) {
        credSelect.addEventListener("change", (e) => {
          state.paymentDraft.creditorId = e.target.value;
        });
      }

      const splitAmt = document.getElementById("simSplitAmt1");
      if (splitAmt) {
        splitAmt.addEventListener("input", (e) => {
          state.paymentDraft.splitAmount1 = e.target.value;
          const a1 = Math.max(0, Math.min(total, Number(e.target.value) || 0));
          const a2 = Math.max(0, total - a1);
          const lbl = document.getElementById("simSplitAmt2Label");
          if (lbl) lbl.textContent = formatPeso(a2);
        });
      }

      const splitM2 = document.getElementById("simSplitMethod2");
      if (splitM2) {
        splitM2.addEventListener("change", (e) => {
          state.paymentDraft.splitMethod2 = e.target.value;
        });
      }

      document.getElementById("simCompletePayBtn").addEventListener("click", completeCheckout);
    } else if (m.type === "receipt") {
      const txn = m.txn;
      modalContent.innerHTML = `
        <div class="sim-modal-head">
          <h4>🧾 Digital Receipt</h4>
          <button class="sim-close-btn" data-close-modal type="button">✕</button>
        </div>
        <div class="receipt-paper">
          <div class="receipt-center">
            <strong>ALING NENA'S SARI-SARI STORE</strong><br/>
            Brgy. San Isidro &bull; Sari POS<br/>
            ${escapeHtml(txn.id)} &bull; ${escapeHtml(txn.time)}
          </div>
          <hr class="receipt-divider" />
          ${txn.items
            .map(
              (line) => `
            <div class="receipt-line">
              <span>${line.qty}x ${escapeHtml(line.name)}</span>
              <span>${formatPeso(line.qty * line.price)}</span>
            </div>
          `
            )
            .join("")}
          <hr class="receipt-divider" />
          ${txn.discount > 0 ? `<div class="receipt-line"><span>Discount</span><span>-${formatPeso(txn.discount)}</span></div>` : ""}
          <div class="receipt-line"><strong>TOTAL</strong><strong>${formatPeso(txn.total)}</strong></div>
          ${txn.payments
            .map(
              (p) => `
            <div class="receipt-line">
              <span>${escapeHtml(p.method)}${p.note ? " (" + escapeHtml(p.note) + ")" : ""}</span>
              <span>${formatPeso(p.amount)}</span>
            </div>
            ${p.change ? `<div class="receipt-line"><span>Change</span><span>${formatPeso(p.change)}</span></div>` : ""}
          `
            )
            .join("")}
          <hr class="receipt-divider" />
          <div class="receipt-center">Salamat po! Come again.</div>
        </div>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-secondary btn-sm" id="simPrintBtn" type="button" style="flex:1;">🖨️ Print 58mm</button>
          <button class="btn btn-primary btn-sm" data-close-modal type="button" style="flex:1;">Done</button>
        </div>
      `;

      document.getElementById("simPrintBtn").addEventListener("click", () => {
        showToast("🖨️ Sent to 58mm Bluetooth thermal printer!");
      });
    } else if (m.type === "addItem") {
      modalContent.innerHTML = `
        <div class="sim-modal-head">
          <h4>Add New Item</h4>
          <button class="sim-close-btn" data-close-modal type="button">✕</button>
        </div>
        <div class="sim-field">
          <label for="newItemName">Item Name</label>
          <input class="sim-input" id="newItemName" value="SkyFlakes Crackers (Single)" />
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="sim-field">
            <label for="newItemPrice">Selling Price (₱)</label>
            <input class="sim-input" id="newItemPrice" type="number" value="8" />
          </div>
          <div class="sim-field">
            <label for="newItemStock">Initial Stock</label>
            <input class="sim-input" id="newItemStock" type="number" value="24" />
          </div>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <div class="sim-field">
            <label for="newItemCat">Category</label>
            <select class="sim-select" id="newItemCat">
              <option>Snacks</option>
              <option>Drinks</option>
              <option>Essentials</option>
              <option>Noodles</option>
              <option>Canned</option>
            </select>
          </div>
          <div class="sim-field">
            <label for="newItemUnit">Sold By</label>
            <select class="sim-select" id="newItemUnit">
              <option>pack</option>
              <option>pc</option>
              <option>sachet</option>
              <option>bottle</option>
              <option>can</option>
            </select>
          </div>
        </div>
        <button class="btn btn-primary btn-block ${shouldHighlight("save-item-btn") ? "coach-highlight" : ""}" id="simSaveItemBtn" type="button">Save Item</button>
      `;

      document.getElementById("simSaveItemBtn").addEventListener("click", () => {
        const name = document.getElementById("newItemName").value.trim();
        const price = Number(document.getElementById("newItemPrice").value) || 0;
        const stock = Math.max(0, Number(document.getElementById("newItemStock").value) || 0);
        const category = document.getElementById("newItemCat").value;
        const unit = document.getElementById("newItemUnit").value;
        if (!name || price <= 0) {
          showToast("Enter a valid item name and price.");
          return;
        }
        state.items.unshift({
          id: "item-" + Date.now(),
          name,
          category,
          price,
          unit,
          stock,
          emoji: "🍪",
          barcode: "4800123" + Math.floor(100000 + Math.random() * 899999),
          sold: 0
        });
        state.modal = null;
        markStep("inventory", 2);
        showToast(`Added "${name}" to Inventory & Order screen!`);
        renderAll();
      });
    } else if (m.type === "addStock") {
      const lowFirst = [...state.items].sort((a, b) => a.stock - b.stock);
      modalContent.innerHTML = `
        <div class="sim-modal-head">
          <h4>📦 Add Stock (Restock Delivery)</h4>
          <button class="sim-close-btn" data-close-modal type="button">✕</button>
        </div>
        <div class="sim-field">
          <label for="restockItemSelect">Select Product</label>
          <select class="sim-select" id="restockItemSelect">
            ${lowFirst
              .map(
                (i) => `<option value="${escapeHtml(i.id)}">${escapeHtml(i.name)} (${i.stock} ${escapeHtml(i.unit)} left)</option>`
              )
              .join("")}
          </select>
        </div>
        <div class="sim-field">
          <label for="restockQty">Quantity Delivered</label>
          <input class="sim-input" id="restockQty" type="number" min="1" value="30" />
        </div>
        <button class="btn btn-primary btn-block ${shouldHighlight("save-stock-btn") ? "coach-highlight" : ""}" id="simSaveStockBtn" type="button">Update Stock</button>
      `;

      document.getElementById("simSaveStockBtn").addEventListener("click", () => {
        const id = document.getElementById("restockItemSelect").value;
        const qty = Math.max(1, Number(document.getElementById("restockQty").value) || 0);
        const item = state.items.find((i) => i.id === id);
        if (item) {
          item.stock += qty;
          state.modal = null;
          markStep("inventory", 3);
          showToast(`Restocked ${item.name} (+${qty} ${item.unit})`);
          renderAll();
        }
      });
    } else if (m.type === "addCreditor") {
      modalContent.innerHTML = `
        <div class="sim-modal-head">
          <h4>Add Creditor (Utang)</h4>
          <button class="sim-close-btn" data-close-modal type="button">✕</button>
        </div>
        <div class="sim-field">
          <label for="newCredName">Customer Name</label>
          <input class="sim-input" id="newCredName" placeholder="e.g., Mang Jose" />
        </div>
        <div class="sim-field">
          <label for="newCredPhone">Phone Number (Optional)</label>
          <input class="sim-input" id="newCredPhone" placeholder="0917 000 0000" />
        </div>
        <button class="btn btn-primary btn-block" id="simSaveCredBtn" type="button">Save Customer</button>
      `;

      document.getElementById("simSaveCredBtn").addEventListener("click", () => {
        const name = document.getElementById("newCredName").value.trim();
        const phone = document.getElementById("newCredPhone").value.trim();
        if (!name) {
          showToast("Please enter a customer name.");
          return;
        }
        state.creditors.unshift({
          id: "c-" + Date.now(),
          name,
          phone,
          note: "New suki",
          balance: 0,
          history: []
        });
        state.modal = null;
        showToast(`Added creditor "${name}"`);
        renderAll();
      });
    } else if (m.type === "creditorDetail") {
      const c = state.creditors.find((x) => x.id === m.creditorId);
      if (!c) {
        state.modal = null;
        renderModal();
        return;
      }
      modalContent.innerHTML = `
        <div class="sim-modal-head">
          <h4>${escapeHtml(c.name)}</h4>
          <button class="sim-close-btn" data-close-modal type="button">✕</button>
        </div>
        <div class="sim-credit-banner">
          <div>
            <div class="sim-row-sub">Remaining Balance</div>
            <div class="sim-row-sub">${escapeHtml(c.phone || "No phone")}</div>
          </div>
          <strong>${formatPeso(c.balance)}</strong>
        </div>

        ${
          c.balance > 0
            ? `
          <div class="sim-field">
            <label for="credPayAmount">Record Payment (Partial or Full)</label>
            <input class="sim-input" id="credPayAmount" type="number" min="1" max="${c.balance}" value="${Math.min(200, c.balance)}" />
          </div>
          <button class="btn btn-primary btn-block ${shouldHighlight("make-payment-btn") ? "coach-highlight" : ""}" id="simRecordCredPayBtn" type="button" style="margin-bottom:12px;">
            Make Payment
          </button>
        `
            : `<div class="sim-change-box"><span>Account Settled</span><span>Paid in Full ✓</span></div>`
        }

        <div class="sim-row-sub" style="margin-bottom:6px; font-weight:700;">HISTORY</div>
        <div class="sim-list">
          ${c.history
            .slice(0, 4)
            .map(
              (h) => `
            <div class="sim-list-row">
              <div>
                <div class="sim-row-title">${escapeHtml(h.label)}</div>
                <div class="sim-row-sub">${escapeHtml(h.time)}</div>
              </div>
              <strong style="color:${h.type === "payment" ? "var(--success)" : "var(--error)"}">
                ${h.type === "payment" ? "−" : "+"}${formatPeso(h.amount)}
              </strong>
            </div>
          `
            )
            .join("")}
        </div>
      `;

      const payBtn = document.getElementById("simRecordCredPayBtn");
      if (payBtn) {
        payBtn.addEventListener("click", () => {
          const amt = Math.min(c.balance, Math.max(1, Number(document.getElementById("credPayAmount").value) || 0));
          c.balance = Math.max(0, c.balance - amt);
          c.history.unshift({
            type: "payment",
            amount: amt,
            label: c.balance === 0 ? "Paid in full (Cash)" : "Partial payment (Cash)",
            time: "Just now"
          });
          markStep("credit", 3);
          showToast(`Recorded ${formatPeso(amt)} payment from ${c.name}!`);
          renderAll();
        });
      }
    }

    modalContent.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.modal = null;
        renderAll();
      });
    });
  }

  function renderNav() {
    document.querySelectorAll(".sim-nav-btn").forEach((btn) => {
      const tab = btn.dataset.simTab;
      btn.classList.toggle("active", state.activeTab === tab);
      btn.classList.toggle(
        "coach-highlight",
        (tab === "credit" && shouldHighlight("nav-credit")) ||
          (tab === "inventory" && shouldHighlight("nav-inventory"))
      );
    });
  }

  function renderAll() {
    renderMissionPanel();
    renderNav();
    if (state.activeTab === "order") renderOrderScreen();
    else if (state.activeTab === "inventory") renderInventoryScreen();
    else if (state.activeTab === "transactions") renderTransactionsScreen();
    else if (state.activeTab === "credit") renderCreditScreen();
    renderModal();
  }

  /* ---------- Auto-Demonstrate Next Step ---------- */
  function runNextMissionStep() {
    const m = state.activeMission;
    let step = getCurrentStepIndex();
    if (step >= MISSIONS[m].steps.length) {
      state.progress[m] = [false, false, false, false];
      state.modal = null;
      step = 0;
    }

    if (m === "cash") {
      if (step === 0) {
        state.activeTab = "order";
        state.modal = null;
        addItemToCart("rice");
        addItemToCart("coffee31");
        showToast("Added Regular Milled Rice & Coffee 3-in-1 to basket.");
      } else if (step === 1) {
        openPaymentModal();
      } else if (step === 2) {
        if (!state.modal || state.modal.type !== "payment") openPaymentModal();
        state.paymentDraft.method = "Cash";
        state.paymentDraft.cashTendered = "50";
        markStep("cash", 2);
        showToast("Entered ₱50 bill — change computed automatically!");
        renderAll();
      } else if (step === 3) {
        completeCheckout();
      }
    } else if (m === "barcode") {
      if (step === 0) {
        state.activeTab = "order";
        markStep("barcode", 0);
        state.modal = { type: "scanner" };
        showToast("Opened Offline ML Kit Barcode Scanner.");
        renderAll();
      } else if (step === 1) {
        state.modal = null;
        addItemToCart("cola", true);
      } else if (step === 2) {
        openPaymentModal();
        state.paymentDraft.method = "GCash";
        state.paymentDraft.proofAttached = true;
        markStep("barcode", 2);
        showToast("Selected GCash & attached proof screenshot.");
        renderAll();
      } else if (step === 3) {
        completeCheckout();
      }
    } else if (m === "credit") {
      if (step === 0) {
        state.activeTab = "order";
        state.modal = null;
        addItemToCart("sardines");
        addItemToCart("noodles");
        openPaymentModal();
      } else if (step === 1) {
        if (!state.modal || state.modal.type !== "payment") openPaymentModal();
        state.paymentDraft.method = "Credit";
        state.paymentDraft.creditorId = "c1";
        completeCheckout();
      } else if (step === 2) {
        state.modal = null;
        state.activeTab = "credit";
        markStep("credit", 2);
        showToast("Opened Credit List — Maria Santos' balance updated!");
        renderAll();
      } else if (step === 3) {
        const maria = state.creditors.find((c) => c.balance > 0);
        if (maria) {
          const payAmt = Math.min(200, maria.balance);
          maria.balance -= payAmt;
          maria.history.unshift({
            type: "payment",
            amount: payAmt,
            label: "Partial payment (Cash)",
            time: "Just now"
          });
          state.modal = { type: "creditorDetail", creditorId: maria.id };
          markStep("credit", 3);
          showToast(`Recorded ${formatPeso(payAmt)} payment from ${maria.name}!`);
          renderAll();
        }
      }
    } else if (m === "inventory") {
      if (step === 0) {
        state.modal = null;
        state.activeTab = "inventory";
        markStep("inventory", 0);
        showToast("Switched to Inventory screen.");
        renderAll();
      } else if (step === 1) {
        markStep("inventory", 1);
        state.modal = { type: "addItem" };
        renderAll();
      } else if (step === 2) {
        state.items.unshift({
          id: "item-" + Date.now(),
          name: "SkyFlakes Crackers (Single)",
          category: "Snacks",
          price: 8,
          unit: "pack",
          stock: 24,
          emoji: "🍪",
          barcode: "4800123456789",
          sold: 0
        });
        state.modal = null;
        markStep("inventory", 2);
        showToast('Saved "SkyFlakes Crackers" — live on Order screen!');
        renderAll();
      } else if (step === 3) {
        const egg = state.items.find((i) => i.id === "egg") || state.items[0];
        egg.stock += 30;
        state.modal = null;
        markStep("inventory", 3);
        showToast(`Restocked ${egg.name} (+30 ${egg.unit})!`);
        renderAll();
      }
    }
  }

  /* ---------- Event Wiring ---------- */
  document.querySelectorAll(".sim-nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeTab = btn.dataset.simTab;
      state.modal = null;
      if (state.activeTab === "credit") markStep("credit", 2);
      if (state.activeTab === "inventory") markStep("inventory", 0);
      renderAll();
    });
  });

  document.querySelectorAll(".mission-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.activeMission = tab.dataset.mission;
      state.modal = null;
      if (state.activeMission === "inventory") {
        state.activeTab = "inventory";
        markStep("inventory", 0);
      } else {
        state.activeTab = "order";
      }
      renderAll();
    });
  });

  // Connect "Try Guide X in Live Demo" buttons from the How-To Guides section
  document.querySelectorAll("[data-launch-mission]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const missionKey = btn.dataset.launchMission;
      if (MISSIONS[missionKey]) {
        state.activeMission = missionKey;
        state.modal = null;
        state.activeTab = missionKey === "inventory" ? "inventory" : "order";
        if (missionKey === "inventory") markStep("inventory", 0);
        renderAll();
        document.getElementById("demo").scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  autoStepBtn.addEventListener("click", runNextMissionStep);

  resetDemoBtn.addEventListener("click", () => {
    const keepMission = state.activeMission;
    state = getInitialData();
    state.activeMission = keepMission;
    showToast("Demo data reset to fresh store state.");
    renderAll();
  });

  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) {
      state.modal = null;
      renderAll();
    }
  });

  // Initial render
  renderAll();
})();
