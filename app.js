(() => {
  "use strict";

  const PRESETS = {
    quad: { label: "UIUC Quad · 61820", lat: 40.1075, lng: -88.2272 },
    "downtown-c": { label: "Downtown Champaign", lat: 40.1175, lng: -88.2435 },
    "downtown-u": { label: "Downtown Urbana", lat: 40.1125, lng: -88.2082 }
  };

  const ZIP_ANCHORS = {
    "61820": { label: "Champaign · 61820", lat: 40.1112, lng: -88.2345 },
    "61801": { label: "Urbana · 61801", lat: 40.1095, lng: -88.2115 },
    "61802": { label: "Urbana East · 61802", lat: 40.1128, lng: -88.1872 },
    "61821": { label: "Champaign West · 61821", lat: 40.1088, lng: -88.2764 },
    "61822": { label: "Champaign North · 61822", lat: 40.1456, lng: -88.2681 },
    "61874": { label: "Savoy · 61874", lat: 40.0564, lng: -88.2517 }
  };

  const SECTION_ORDER = [
    "Entrees",
    "Appetizers & Small Plates",
    "Sides",
    "Desserts & Drinks"
  ];

  const STORAGE_SAVED_KEY = "vegindex_saved_ids_v1";
  const STORAGE_FLAGS_KEY = "vegindex_flagged_reports_v1";

  const state = {
    restaurants: [],
    anchor: { ...PRESETS.quad },
    searchQuery: "",
    diet: "any",
    minEntrees: 1,
    neighborhood: "all",
    cuisines: new Set(),
    prices: new Set(),
    maxDistance: 10,
    proteinOnly: false,
    mixedOnly: false,
    noBrothOnly: false,
    dedicatedFryerOnly: false,
    modifiableOnly: false,
    sortBy: "distance",
    selectedId: null,
    detailFilter: "all",
    activeView: "explore",
    savedIds: new Set(loadJsonStorage(STORAGE_SAVED_KEY, []))
  };

  // ==================== HELPERS ====================
  function loadJsonStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJsonStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    try {
      const parsed = new URL(url);
      if (parsed.protocol === "https:" || parsed.protocol === "http:") {
        return parsed.href;
      }
    } catch {
      // Invalid URL
    }
    return "#";
  }

  function haversineMiles(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 3958.8;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function getMetrics(restaurant) {
    const items = restaurant.menuItems || [];
    const entrees = items.filter((i) => i.section === "Entrees");
    const veganItems = items.filter((i) => i.diet === "vegan");
    const vegItems = items.filter((i) => i.diet === "vegetarian");
    const veganEntrees = entrees.filter((i) => i.diet === "vegan");
    const proteinItems = items.filter((i) => i.hasProtein);
    const modifiableItems = items.filter((i) => i.modifiableToVegan);

    return {
      totalItems: items.length,
      entreeCount: entrees.length,
      veganEntreeCount: veganEntrees.length,
      veganCount: veganItems.length,
      vegOnlyCount: vegItems.length,
      proteinCount: proteinItems.length,
      hasModifiable: modifiableItems.length > 0,
      distanceMi: haversineMiles(
        state.anchor.lat,
        state.anchor.lng,
        restaurant.lat,
        restaurant.lng
      )
    };
  }

  function getMatchedDishes(restaurant, query) {
    if (!query) return [];
    const q = query.toLowerCase();
    return (restaurant.menuItems || []).filter((item) => {
      return (
        item.name.toLowerCase().includes(q) ||
        (item.proteinSource && item.proteinSource.toLowerCase().includes(q)) ||
        (item.notes && item.notes.toLowerCase().includes(q))
      );
    });
  }

  function priceValue(tier) {
    return (tier || "$$").length;
  }

  // ==================== FILTER & SORT ====================
  function getFilteredRestaurants() {
    const q = state.searchQuery.trim().toLowerCase();

    const matched = state.restaurants
      .map((r) => ({
        restaurant: r,
        metrics: getMetrics(r),
        matchedDishes: getMatchedDishes(r, q)
      }))
      .filter(({ restaurant: r, metrics: m, matchedDishes }) => {
        if (state.maxDistance < 10 && m.distanceMi > state.maxDistance) {
          return false;
        }
        if (state.neighborhood !== "all" && r.neighborhood !== state.neighborhood) {
          return false;
        }
        if (state.cuisines.size > 0 && !state.cuisines.has(r.cuisine)) {
          return false;
        }
        if (state.prices.size > 0 && !state.prices.has(r.priceTier)) {
          return false;
        }
        if (state.proteinOnly && !r.hasPlantProtein) return false;
        if (state.mixedOnly && !r.mixedGroupFriendly) return false;
        if (state.noBrothOnly && !r.noMeatBroth) return false;
        if (state.dedicatedFryerOnly && !r.dedicatedFryer) return false;
        if (state.modifiableOnly && !m.hasModifiable) return false;

        // Diet & Entree integrity check
        if (state.diet === "vegan") {
          if (m.veganEntreeCount < state.minEntrees) return false;
        } else {
          // Both "any" and "vegetarian" include vegan entrees as safe for vegetarians
          if (m.entreeCount < state.minEntrees) return false;
        }

        // Instant text search across restaurant metadata & menu dishes
        if (q) {
          const metaMatch =
            r.name.toLowerCase().includes(q) ||
            r.cuisine.toLowerCase().includes(q) ||
            r.neighborhood.toLowerCase().includes(q) ||
            r.address.toLowerCase().includes(q);
          if (!metaMatch && matchedDishes.length === 0) return false;
        }

        return true;
      });

    matched.sort((a, b) => {
      switch (state.sortBy) {
        case "vegan":
          return (
            b.metrics.veganEntreeCount - a.metrics.veganEntreeCount ||
            b.metrics.veganCount - a.metrics.veganCount ||
            a.metrics.distanceMi - b.metrics.distanceMi
          );
        case "total":
          return (
            b.metrics.totalItems - a.metrics.totalItems ||
            a.metrics.distanceMi - b.metrics.distanceMi
          );
        case "protein":
          return (
            b.metrics.proteinCount - a.metrics.proteinCount ||
            a.metrics.distanceMi - b.metrics.distanceMi
          );
        case "price":
          return (
            priceValue(a.restaurant.priceTier) - priceValue(b.restaurant.priceTier) ||
            a.metrics.distanceMi - b.metrics.distanceMi
          );
        case "distance":
        default:
          return a.metrics.distanceMi - b.metrics.distanceMi;
      }
    });

    return matched;
  }

  // ==================== RENDERING ====================
  function updateHeroSnapshot() {
    const totalRestaurants = state.restaurants.length;
    const totalDishes = state.restaurants.reduce(
      (sum, r) => sum + (r.menuItems ? r.menuItems.length : 0),
      0
    );
    const veganReady = state.restaurants.filter((r) =>
      (r.menuItems || []).some((i) => i.section === "Entrees" && i.diet === "vegan")
    ).length;

    document.getElementById("statRestaurants").textContent = String(totalRestaurants);
    document.getElementById("statDishes").textContent = String(totalDishes);
    document.getElementById("statVeganSpots").textContent = String(veganReady);
  }

  function renderCuisineChips() {
    const container = document.getElementById("cuisineCheckboxes");
    const cuisines = Array.from(new Set(state.restaurants.map((r) => r.cuisine))).sort();
    container.innerHTML = cuisines
      .map((cuisine) => {
        const active = state.cuisines.has(cuisine) ? "is-active" : "";
        return `<button type="button" class="cuisine-chip ${active}" data-cuisine="${escapeHtml(cuisine)}">${escapeHtml(cuisine)}</button>`;
      })
      .join("");
  }

  function renderActiveFiltersBar() {
    const bar = document.getElementById("activeFiltersBar");
    const pills = [];

    if (state.searchQuery.trim()) {
      pills.push({ label: `Search: "${state.searchQuery.trim()}"`, clear: "search" });
    }
    if (state.diet !== "any") {
      pills.push({
        label: state.diet === "vegan" ? "🌱 Vegan Entrees" : "🥦 Vegetarian-Friendly",
        clear: "diet"
      });
    }
    if (state.minEntrees > 1) {
      pills.push({ label: `${state.minEntrees}+ Entrees`, clear: "minEntrees" });
    }
    if (state.neighborhood !== "all") {
      pills.push({ label: state.neighborhood, clear: "neighborhood" });
    }
    state.cuisines.forEach((c) => pills.push({ label: c, clear: `cuisine:${c}` }));
    state.prices.forEach((p) => pills.push({ label: `Price: ${p}`, clear: `price:${p}` }));
    if (state.maxDistance < 10) {
      pills.push({ label: `Within ${state.maxDistance} mi`, clear: "distance" });
    }
    if (state.proteinOnly) pills.push({ label: "💪 Plant Protein", clear: "protein" });
    if (state.mixedOnly) pills.push({ label: "👥 Mixed-Group", clear: "mixed" });
    if (state.noBrothOnly) pills.push({ label: "🍲 No Meat Broth", clear: "noBroth" });
    if (state.dedicatedFryerOnly) pills.push({ label: "🍟 Dedicated Fryer", clear: "fryer" });
    if (state.modifiableOnly) pills.push({ label: "✏️ Vegan-Modifiable", clear: "modifiable" });

    const mobileCount = document.getElementById("mobileFilterCount");
    if (pills.length > 0) {
      mobileCount.textContent = String(pills.length);
      mobileCount.classList.remove("hidden");
      bar.classList.remove("hidden");
      bar.innerHTML =
        pills
          .map(
            (p) =>
              `<span class="active-pill">${escapeHtml(p.label)} <button type="button" data-clear="${escapeHtml(p.clear)}" aria-label="Remove filter">✕</button></span>`
          )
          .join("") +
        `<button type="button" class="link-btn" data-clear="all">Clear all</button>`;
    } else {
      mobileCount.classList.add("hidden");
      bar.classList.add("hidden");
      bar.innerHTML = "";
    }
  }

  function buildRestaurantCardHtml({ restaurant: r, metrics: m, matchedDishes }) {
    const isSaved = state.savedIds.has(r.id);
    const isSelected = state.selectedId === r.id;
    const distanceStr = `${m.distanceMi.toFixed(1)} mi`;

    const matchedHtml =
      matchedDishes && matchedDishes.length > 0
        ? `<div class="matched-dishes"><strong>Matching dishes:</strong> ${matchedDishes
            .slice(0, 3)
            .map((d) => `${d.diet === "vegan" ? "🌱" : "🥦"} ${escapeHtml(d.name)}`)
            .join(" · ")}${matchedDishes.length > 3 ? ` (+${matchedDishes.length - 3} more)` : ""}</div>`
        : "";

    const trustFlags = [
      r.noMeatBroth ? "🍲 Clean Broth" : "⚠️ Check Broth/Sauces",
      r.dedicatedFryer ? "🍟 Dedicated Fryer" : "⚠️ Shared Fryer",
      r.mixedGroupFriendly ? "👥 Mixed-Group" : "🌿 Dedicated Veg"
    ];

    return `
      <article class="restaurant-card ${isSelected ? "is-selected" : ""}" data-id="${escapeHtml(r.id)}">
        <div class="card-header">
          <div>
            <button type="button" class="card-title-btn" data-open-detail="${escapeHtml(r.id)}">
              <h3>${escapeHtml(r.name)}</h3>
            </button>
            <div class="card-subtitle">
              <span class="neighborhood-tag">${escapeHtml(r.neighborhood)}</span>
              <span>${escapeHtml(r.cuisine)}</span>
              <span>·</span>
              <span>${escapeHtml(r.priceTier)}</span>
            </div>
          </div>
          <div class="card-right-meta">
            <span class="distance-pill" title="Distance from ${escapeHtml(state.anchor.label)}">${distanceStr}</span>
            <button
              type="button"
              class="save-btn ${isSaved ? "is-saved" : ""}"
              data-toggle-save="${escapeHtml(r.id)}"
              aria-label="${isSaved ? "Remove from saved" : "Save restaurant"}"
              aria-pressed="${isSaved}"
            >
              ${isSaved ? "♥" : "♡"}
            </button>
          </div>
        </div>

        <div class="card-metrics">
          <span class="badge badge-entree">🍽️ ${m.entreeCount} Qualifying Entrees</span>
          <span class="badge badge-vegan">🌱 ${m.veganCount} Vegan</span>
          ${m.vegOnlyCount > 0 ? `<span class="badge badge-veg">🥦 ${m.vegOnlyCount} Vegetarian</span>` : ""}
          ${r.hasPlantProtein ? `<span class="badge badge-protein">💪 ${m.proteinCount} Protein Dishes</span>` : ""}
          ${m.hasModifiable ? `<span class="badge badge-neutral">✏️ Vegan-Modifiable</span>` : ""}
        </div>

        ${matchedHtml}

        <div class="card-footer">
          <div class="trust-flags">
            ${trustFlags.map((flag) => `<span>${escapeHtml(flag)}</span>`).join("")}
          </div>
          <div class="card-actions">
            <button type="button" class="btn btn-outline btn-sm" data-open-detail="${escapeHtml(r.id)}">
              Inspect Menu (${m.totalItems})
            </button>
            <a
              class="btn btn-primary btn-sm"
              href="${safeUrl(r.bookingUrl)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              ${r.bookingPlatform === "Direct" ? "Visit / Order" : `Book (${escapeHtml(r.bookingPlatform)})`}
            </a>
          </div>
        </div>
      </article>
    `;
  }

  function renderRestaurants() {
    const listEl = document.getElementById("restaurantList");
    const summaryEl = document.getElementById("resultsSummary");
    const matches = getFilteredRestaurants();

    renderActiveFiltersBar();

    summaryEl.textContent = `Showing ${matches.length} of ${state.restaurants.length} Champaign–Urbana spots near ${state.anchor.label}`;

    if (matches.length === 0) {
      listEl.innerHTML = `
        <div class="info-card">
          <h3>No restaurants match those exact filters</h3>
          <p style="margin: 8px 0 14px;">Try lowering the minimum entree count, expanding max distance, or clearing a kitchen flag.</p>
          <button type="button" class="btn btn-primary btn-sm" id="emptyResetBtn">Reset All Filters</button>
        </div>
      `;
      const btn = document.getElementById("emptyResetBtn");
      if (btn) btn.addEventListener("click", resetAllFilters);
      return;
    }

    listEl.innerHTML = matches.map(buildRestaurantCardHtml).join("");
  }

  function renderSavedList() {
    const savedEl = document.getElementById("savedList");
    const badge = document.getElementById("savedCountBadge");
    badge.textContent = String(state.savedIds.size);

    const saved = state.restaurants
      .filter((r) => state.savedIds.has(r.id))
      .map((r) => ({ restaurant: r, metrics: getMetrics(r), matchedDishes: [] }));

    if (saved.length === 0) {
      savedEl.innerHTML = `
        <div class="info-card">
          <h3>No saved restaurants yet</h3>
          <p style="margin: 8px 0 14px;">Tap the ♡ icon on any Champaign–Urbana spot to shortlist options for your group dinner.</p>
          <button type="button" class="btn btn-primary btn-sm" data-nav="explore">Browse Directory</button>
        </div>
      `;
      return;
    }

    savedEl.innerHTML = saved.map(buildRestaurantCardHtml).join("");
  }

  function renderDetailDrawer(restaurantId) {
    const r = state.restaurants.find((item) => item.id === restaurantId);
    if (!r) return;

    state.selectedId = r.id;
    const m = getMetrics(r);
    const isSaved = state.savedIds.has(r.id);

    document.getElementById("detailNeighborhood").textContent = `${r.neighborhood} · ${r.cuisine}`;
    const saveBtn = document.getElementById("detailSaveBtn");
    saveBtn.textContent = isSaved ? "♥ Saved" : "♡ Save";
    saveBtn.classList.toggle("is-saved", isSaved);

    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${r.name}, ${r.address}`
    )}`;

    const items = (r.menuItems || []).filter((item) => {
      if (state.detailFilter === "vegan") return item.diet === "vegan";
      if (state.detailFilter === "protein") return item.hasProtein;
      return true;
    });

    const grouped = {};
    SECTION_ORDER.forEach((sec) => {
      grouped[sec] = [];
    });
    items.forEach((item) => {
      const sec = grouped[item.section] ? item.section : "Entrees";
      grouped[sec].push(item);
    });

    const sectionsHtml = SECTION_ORDER.filter((sec) => grouped[sec].length > 0)
      .map((sec) => {
        const rows = grouped[sec]
          .map((item) => {
            const emoji = item.diet === "vegan" ? "🌱" : "🥦";
            const dietBadge =
              item.diet === "vegan"
                ? `<span class="badge badge-vegan">Vegan</span>`
                : `<span class="badge badge-veg">Vegetarian</span>`;
            const proteinBadge = item.hasProtein
              ? `<span class="badge badge-protein">💪 ${escapeHtml(item.proteinSource)}</span>`
              : "";
            const modBadge = item.modifiableToVegan
              ? `<span class="badge badge-neutral">✏️ Vegan-Modifiable</span>`
              : "";

            return `
              <div class="menu-item">
                <div class="menu-item-top">
                  <span class="menu-item-name">${emoji} ${escapeHtml(item.name)}</span>
                  <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end;">
                    ${dietBadge}
                    ${proteinBadge}
                    ${modBadge}
                  </div>
                </div>
                ${item.notes ? `<p class="menu-item-notes">${escapeHtml(item.notes)}</p>` : ""}
              </div>
            `;
          })
          .join("");

        return `
          <div class="menu-section">
            <div class="menu-section-head">
              <h4>${escapeHtml(sec)}</h4>
              <span class="meta">${grouped[sec].length} ${grouped[sec].length === 1 ? "item" : "items"}</span>
            </div>
            ${rows}
          </div>
        `;
      })
      .join("");

    document.getElementById("detailBody").innerHTML = `
      <div class="detail-header">
        <h2 id="detailTitle">${escapeHtml(r.name)}</h2>
        <div class="detail-address">
          ${escapeHtml(r.address)} · <strong>${m.distanceMi.toFixed(1)} mi</strong> away · ${escapeHtml(r.priceTier)} ·
          <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer">Open in Maps ↗</a>
        </div>
        <div class="card-metrics">
          <span class="badge badge-entree">🍽️ ${m.entreeCount} Entrees</span>
          <span class="badge badge-vegan">🌱 ${m.veganCount} Vegan</span>
          <span class="badge badge-veg">🥦 ${m.vegOnlyCount} Veg</span>
          <span class="badge ${r.noMeatBroth ? "badge-vegan" : "badge-warn"}">
            ${r.noMeatBroth ? "🍲 Verified No Meat Broth" : "⚠️ Ask About Broth/Sauces"}
          </span>
          <span class="badge ${r.dedicatedFryer ? "badge-vegan" : "badge-warn"}">
            ${r.dedicatedFryer ? "🍟 Dedicated Veg Fryer" : "⚠️ Shared Fryer"}
          </span>
        </div>
      </div>

      <div class="kitchen-box">
        <strong>Kitchen &amp; Verification Notes</strong>
        <span>${escapeHtml(r.kitchenNotes || "Menu items audited for plant-based clarity.")}</span>
      </div>

      <div class="detail-filter-tabs" role="group" aria-label="Filter dish list">
        <button type="button" class="chip ${state.detailFilter === "all" ? "is-active" : ""}" data-detail-tab="all">
          All Qualifying (${r.menuItems.length})
        </button>
        <button type="button" class="chip ${state.detailFilter === "vegan" ? "is-active" : ""}" data-detail-tab="vegan">
          🌱 Vegan Only (${m.veganCount})
        </button>
        <button type="button" class="chip ${state.detailFilter === "protein" ? "is-active" : ""}" data-detail-tab="protein">
          💪 Protein-Rich (${m.proteinCount})
        </button>
      </div>

      ${sectionsHtml || '<p class="meta" style="margin-top:16px;">No dishes match that tab filter.</p>'}

      <div class="booking-box">
        <div>
          <strong>Ready to dine or reserve?</strong>
          <div style="font-size:0.86rem;color:var(--ink-muted);">
            Direct link via ${escapeHtml(r.bookingPlatform)}
          </div>
        </div>
        <a
          class="btn btn-primary"
          href="${safeUrl(r.bookingUrl)}"
          target="_blank"
          rel="noopener noreferrer"
        >
          ${r.bookingPlatform === "Direct" ? "Open Restaurant Website ↗" : `Reserve on ${escapeHtml(r.bookingPlatform)} ↗`}
        </a>
      </div>

      <div class="detail-footer-meta">
        <span>Last Verified: <strong>${escapeHtml(r.lastVerifiedDate)}</strong></span>
        <button type="button" class="link-btn" id="detailFlagBtn">🚩 Flag a Menu Change</button>
      </div>
    `;

    document.getElementById("detailBackdrop").classList.remove("hidden");
    document.getElementById("detailDrawer").classList.remove("hidden");
    document.body.style.overflow = "hidden";
    renderRestaurants();
  }

  function closeDetailDrawer() {
    state.selectedId = null;
    state.detailFilter = "all";
    document.getElementById("detailBackdrop").classList.add("hidden");
    document.getElementById("detailDrawer").classList.add("hidden");
    document.body.style.overflow = "";
    renderRestaurants();
  }

  // ==================== ACTIONS & SYNC ====================
  function syncSearchInputs(val) {
    state.searchQuery = val;
    const heroInput = document.getElementById("heroSearchInput");
    const dirInput = document.getElementById("directorySearchInput");
    const clearBtn = document.getElementById("clearHeroSearch");
    if (heroInput.value !== val) heroInput.value = val;
    if (dirInput.value !== val) dirInput.value = val;
    clearBtn.classList.toggle("hidden", !val);
    renderRestaurants();
  }

  function syncQuickChips() {
    document.querySelectorAll("[data-quick]").forEach((btn) => {
      const key = btn.getAttribute("data-quick");
      let active = false;
      if (key === "vegan") active = state.diet === "vegan";
      if (key === "protein") active = state.proteinOnly;
      if (key === "mixed") active = state.mixedOnly;
      if (key === "campustown") active = state.neighborhood === "Campustown";
      if (key === "nobroth") active = state.noBrothOnly;
      btn.classList.toggle("is-active", active);
    });
  }

  function resetAllFilters() {
    state.searchQuery = "";
    state.diet = "any";
    state.minEntrees = 1;
    state.neighborhood = "all";
    state.cuisines.clear();
    state.prices.clear();
    state.maxDistance = 10;
    state.proteinOnly = false;
    state.mixedOnly = false;
    state.noBrothOnly = false;
    state.dedicatedFryerOnly = false;
    state.modifiableOnly = false;

    document.getElementById("heroSearchInput").value = "";
    document.getElementById("directorySearchInput").value = "";
    document.getElementById("clearHeroSearch").classList.add("hidden");
    document.getElementById("minEntreesFilter").value = "1";
    document.getElementById("neighborhoodFilter").value = "all";
    document.getElementById("maxDistanceFilter").value = "10";
    document.getElementById("distanceReadout").textContent = "10+ mi";
    document.getElementById("proteinFilter").checked = false;
    document.getElementById("mixedGroupFilter").checked = false;
    document.getElementById("noBrothFilter").checked = false;
    document.getElementById("dedicatedFryerFilter").checked = false;
    document.getElementById("modifiableFilter").checked = false;

    document.querySelectorAll("#dietSegmented .seg-btn").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-diet") === "any");
    });
    document.querySelectorAll("#pricePills .pill-toggle").forEach((b) => b.classList.remove("is-active"));
    renderCuisineChips();
    syncQuickChips();
    renderRestaurants();
  }

  function switchView(viewName) {
    state.activeView = viewName;
    ["explore", "standards", "mission", "saved"].forEach((name) => {
      const el = document.getElementById(`view-${name}`);
      if (el) el.classList.toggle("hidden", name !== viewName);
    });

    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-nav") === viewName);
    });

    document.getElementById("mobileNav").classList.add("hidden");
    document.getElementById("mobileMenuBtn").setAttribute("aria-expanded", "false");

    if (viewName === "saved") {
      renderSavedList();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleSaved(id) {
    if (state.savedIds.has(id)) {
      state.savedIds.delete(id);
    } else {
      state.savedIds.add(id);
    }
    saveJsonStorage(STORAGE_SAVED_KEY, Array.from(state.savedIds));
    document.getElementById("savedCountBadge").textContent = String(state.savedIds.size);
    renderRestaurants();
    if (state.activeView === "saved") renderSavedList();
    if (state.selectedId === id) {
      const saveBtn = document.getElementById("detailSaveBtn");
      const isSaved = state.savedIds.has(id);
      saveBtn.textContent = isSaved ? "♥ Saved" : "♡ Save";
      saveBtn.classList.toggle("is-saved", isSaved);
    }
  }

  function setAnchor(anchorObj) {
    state.anchor = anchorObj;
    document.getElementById("headerLocationLabel").textContent = anchorObj.label;
    renderRestaurants();
    if (state.activeView === "saved") renderSavedList();
  }

  function requestUserGeolocation() {
    const labelEl = document.getElementById("headerLocationLabel");
    if (!navigator.geolocation) {
      document.getElementById("locationModal").classList.remove("hidden");
      return;
    }

    const prevText = labelEl.textContent;
    labelEl.textContent = "Locating...";
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setAnchor({
          label: `Near You (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)})`,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
        document.getElementById("locationModal").classList.add("hidden");
      },
      () => {
        labelEl.textContent = prevText;
        document.getElementById("locationModal").classList.remove("hidden");
        const err = document.getElementById("zipError");
        err.textContent = "Location permission declined — enter a C-U ZIP code or choose an anchor below.";
        err.classList.remove("hidden");
      },
      { timeout: 8000 }
    );
  }

  function openFlagModal(prefillName = "") {
    const modal = document.getElementById("flagModal");
    document.getElementById("flagForm").classList.remove("hidden");
    document.getElementById("flagSuccess").classList.add("hidden");
    document.getElementById("flagRestaurant").value = prefillName;
    document.getElementById("flagDetails").value = "";
    modal.classList.remove("hidden");
  }

  // ==================== EVENT BINDING ====================
  function bindEvents() {
    // Top navigation
    document.addEventListener("click", (e) => {
      const navTrigger = e.target.closest("[data-nav]");
      if (navTrigger) {
        e.preventDefault();
        switchView(navTrigger.getAttribute("data-nav"));
        return;
      }

      const openDetailBtn = e.target.closest("[data-open-detail]");
      if (openDetailBtn) {
        renderDetailDrawer(openDetailBtn.getAttribute("data-open-detail"));
        return;
      }

      const saveTrigger = e.target.closest("[data-toggle-save]");
      if (saveTrigger) {
        toggleSaved(saveTrigger.getAttribute("data-toggle-save"));
        return;
      }

      const detailTab = e.target.closest("[data-detail-tab]");
      if (detailTab && state.selectedId) {
        state.detailFilter = detailTab.getAttribute("data-detail-tab");
        renderDetailDrawer(state.selectedId);
        return;
      }

      const clearTrigger = e.target.closest("[data-clear]");
      if (clearTrigger) {
        const key = clearTrigger.getAttribute("data-clear");
        if (key === "all") {
          resetAllFilters();
          return;
        }
        if (key === "search") syncSearchInputs("");
        if (key === "diet") {
          state.diet = "any";
          document.querySelectorAll("#dietSegmented .seg-btn").forEach((b) => {
            b.classList.toggle("is-active", b.getAttribute("data-diet") === "any");
          });
        }
        if (key === "minEntrees") {
          state.minEntrees = 1;
          document.getElementById("minEntreesFilter").value = "1";
        }
        if (key === "neighborhood") {
          state.neighborhood = "all";
          document.getElementById("neighborhoodFilter").value = "all";
        }
        if (key.startsWith("cuisine:")) {
          state.cuisines.delete(key.replace("cuisine:", ""));
          renderCuisineChips();
        }
        if (key.startsWith("price:")) {
          const p = key.replace("price:", "");
          state.prices.delete(p);
          document.querySelectorAll("#pricePills .pill-toggle").forEach((b) => {
            if (b.getAttribute("data-price") === p) b.classList.remove("is-active");
          });
        }
        if (key === "distance") {
          state.maxDistance = 10;
          document.getElementById("maxDistanceFilter").value = "10";
          document.getElementById("distanceReadout").textContent = "10+ mi";
        }
        if (key === "protein") {
          state.proteinOnly = false;
          document.getElementById("proteinFilter").checked = false;
        }
        if (key === "mixed") {
          state.mixedOnly = false;
          document.getElementById("mixedGroupFilter").checked = false;
        }
        if (key === "noBroth") {
          state.noBrothOnly = false;
          document.getElementById("noBrothFilter").checked = false;
        }
        if (key === "fryer") {
          state.dedicatedFryerOnly = false;
          document.getElementById("dedicatedFryerFilter").checked = false;
        }
        if (key === "modifiable") {
          state.modifiableOnly = false;
          document.getElementById("modifiableFilter").checked = false;
        }
        syncQuickChips();
        renderRestaurants();
      }
    });

    // Mobile nav toggle
    document.getElementById("mobileMenuBtn").addEventListener("click", () => {
      const mobileNav = document.getElementById("mobileNav");
      const expanded = mobileNav.classList.toggle("hidden") === false;
      document.getElementById("mobileMenuBtn").setAttribute("aria-expanded", String(expanded));
    });

    // Search inputs
    document.getElementById("heroSearchInput").addEventListener("input", (e) => {
      syncSearchInputs(e.target.value);
    });
    document.getElementById("directorySearchInput").addEventListener("input", (e) => {
      syncSearchInputs(e.target.value);
    });
    document.getElementById("clearHeroSearch").addEventListener("click", () => {
      syncSearchInputs("");
    });

    // Quick chips
    document.querySelectorAll("[data-quick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-quick");
        if (key === "vegan") {
          state.diet = state.diet === "vegan" ? "any" : "vegan";
          document.querySelectorAll("#dietSegmented .seg-btn").forEach((b) => {
            b.classList.toggle("is-active", b.getAttribute("data-diet") === state.diet);
          });
        } else if (key === "protein") {
          state.proteinOnly = !state.proteinOnly;
          document.getElementById("proteinFilter").checked = state.proteinOnly;
        } else if (key === "mixed") {
          state.mixedOnly = !state.mixedOnly;
          document.getElementById("mixedGroupFilter").checked = state.mixedOnly;
        } else if (key === "campustown") {
          state.neighborhood = state.neighborhood === "Campustown" ? "all" : "Campustown";
          document.getElementById("neighborhoodFilter").value = state.neighborhood;
        } else if (key === "nobroth") {
          state.noBrothOnly = !state.noBrothOnly;
          document.getElementById("noBrothFilter").checked = state.noBrothOnly;
        }
        syncQuickChips();
        renderRestaurants();
      });
    });

    // Diet segmented control
    document.getElementById("dietSegmented").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-diet]");
      if (!btn) return;
      state.diet = btn.getAttribute("data-diet");
      document.querySelectorAll("#dietSegmented .seg-btn").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      syncQuickChips();
      renderRestaurants();
    });

    // Tier 1 inputs
    document.getElementById("minEntreesFilter").addEventListener("change", (e) => {
      state.minEntrees = Number(e.target.value) || 1;
      renderRestaurants();
    });

    document.getElementById("neighborhoodFilter").addEventListener("change", (e) => {
      state.neighborhood = e.target.value;
      syncQuickChips();
      renderRestaurants();
    });

    document.getElementById("pricePills").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-price]");
      if (!btn) return;
      const price = btn.getAttribute("data-price");
      if (state.prices.has(price)) {
        state.prices.delete(price);
        btn.classList.remove("is-active");
      } else {
        state.prices.add(price);
        btn.classList.add("is-active");
      }
      renderRestaurants();
    });

    document.getElementById("maxDistanceFilter").addEventListener("input", (e) => {
      const val = Number(e.target.value);
      state.maxDistance = val;
      document.getElementById("distanceReadout").textContent = val >= 10 ? "10+ mi" : `${val} mi`;
      renderRestaurants();
    });

    document.getElementById("cuisineCheckboxes").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cuisine]");
      if (!btn) return;
      const cuisine = btn.getAttribute("data-cuisine");
      if (state.cuisines.has(cuisine)) {
        state.cuisines.delete(cuisine);
        btn.classList.remove("is-active");
      } else {
        state.cuisines.add(cuisine);
        btn.classList.add("is-active");
      }
      renderRestaurants();
    });

    // Tier 2 checkboxes
    const boolBindings = [
      ["proteinFilter", "proteinOnly"],
      ["mixedGroupFilter", "mixedOnly"],
      ["noBrothFilter", "noBrothOnly"],
      ["dedicatedFryerFilter", "dedicatedFryerOnly"],
      ["modifiableFilter", "modifiableOnly"]
    ];
    boolBindings.forEach(([elId, prop]) => {
      document.getElementById(elId).addEventListener("change", (e) => {
        state[prop] = e.target.checked;
        syncQuickChips();
        renderRestaurants();
      });
    });

    document.getElementById("sortSelect").addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      renderRestaurants();
    });

    document.getElementById("resetFiltersBtn").addEventListener("click", resetAllFilters);

    // Mobile filter drawer
    document.getElementById("openMobileFiltersBtn").addEventListener("click", () => {
      document.getElementById("filterRail").classList.add("is-open");
    });
    document.getElementById("closeMobileFiltersBtn").addEventListener("click", () => {
      document.getElementById("filterRail").classList.remove("is-open");
    });

    // Detail drawer controls
    document.getElementById("closeDetailBtn").addEventListener("click", closeDetailDrawer);
    document.getElementById("detailBackdrop").addEventListener("click", closeDetailDrawer);
    document.getElementById("detailSaveBtn").addEventListener("click", () => {
      if (state.selectedId) toggleSaved(state.selectedId);
    });
    document.getElementById("detailBody").addEventListener("click", (e) => {
      if (e.target && e.target.id === "detailFlagBtn" && state.selectedId) {
        const r = state.restaurants.find((item) => item.id === state.selectedId);
        openFlagModal(r ? r.name : "");
      }
    });

    // Geolocation & Location Modal
    document.getElementById("findNearMeBtn").addEventListener("click", requestUserGeolocation);
    document.getElementById("modalUseGpsBtn").addEventListener("click", requestUserGeolocation);
    document.getElementById("openLocationBtn").addEventListener("click", () => {
      document.getElementById("zipError").classList.add("hidden");
      document.getElementById("locationModal").classList.remove("hidden");
    });
    document.getElementById("closeLocationModal").addEventListener("click", () => {
      document.getElementById("locationModal").classList.add("hidden");
    });
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = PRESETS[btn.getAttribute("data-preset")];
        if (preset) {
          setAnchor({ ...preset });
          document.getElementById("locationModal").classList.add("hidden");
        }
      });
    });

    document.getElementById("zipForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const raw = document.getElementById("zipInput").value.trim().slice(0, 5);
      const err = document.getElementById("zipError");
      err.classList.add("hidden");

      if (!/^\d{5}$/.test(raw)) {
        err.textContent = "Please enter a valid 5-digit ZIP code (e.g. 61820).";
        err.classList.remove("hidden");
        return;
      }

      if (ZIP_ANCHORS[raw]) {
        setAnchor({ ...ZIP_ANCHORS[raw] });
        document.getElementById("locationModal").classList.add("hidden");
        return;
      }

      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?postalcode=${raw}&country=US&format=json&limit=1`
        );
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setAnchor({
            label: `ZIP ${raw}`,
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon)
          });
          document.getElementById("locationModal").classList.add("hidden");
          return;
        }
      } catch {
        // Network blocked or offline
      }

      err.textContent = "Could not look up that ZIP offline. Try 61820, 61801, 61821, or 61874.";
      err.classList.remove("hidden");
    });

    // Flag / Suggest Modal
    document.getElementById("openSuggestBtn").addEventListener("click", () => openFlagModal(""));
    document.getElementById("footerFlagBtn").addEventListener("click", () => openFlagModal(""));
    document.getElementById("closeFlagModal").addEventListener("click", () => {
      document.getElementById("flagModal").classList.add("hidden");
    });
    document.getElementById("cancelFlagBtn").addEventListener("click", () => {
      document.getElementById("flagModal").classList.add("hidden");
    });
    document.getElementById("closeFlagSuccessBtn").addEventListener("click", () => {
      document.getElementById("flagModal").classList.add("hidden");
    });

    document.getElementById("flagForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const restaurantName = document.getElementById("flagRestaurant").value.trim();
      const type = document.getElementById("flagType").value;
      const details = document.getElementById("flagDetails").value.trim();

      const existing = loadJsonStorage(STORAGE_FLAGS_KEY, []);
      existing.push({
        restaurantName,
        type,
        details,
        submittedAt: new Date().toISOString()
      });
      saveJsonStorage(STORAGE_FLAGS_KEY, existing);

      document.getElementById("flagForm").classList.add("hidden");
      document.getElementById("flagSummaryText").textContent =
        `Recorded report for "${restaurantName}". Your feedback helps keep Champaign–Urbana menus verified.`;
      document.getElementById("flagSuccess").classList.remove("hidden");
    });

    // Escape key closes drawers/modals
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeDetailDrawer();
        document.getElementById("locationModal").classList.add("hidden");
        document.getElementById("flagModal").classList.add("hidden");
        document.getElementById("filterRail").classList.remove("is-open");
      }
    });
  }

  // ==================== INIT ====================
  async function loadRestaurants() {
    try {
      if (window.location.protocol !== "file:") {
        const res = await fetch("./restaurants.json");
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) return data;
        }
      }
    } catch {
      // Fallback below
    }
    return Array.isArray(window.VEGINDEX_DATA) ? window.VEGINDEX_DATA : [];
  }

  async function init() {
    bindEvents();
    state.restaurants = await loadRestaurants();
    document.getElementById("savedCountBadge").textContent = String(state.savedIds.size);
    updateHeroSnapshot();
    renderCuisineChips();
    renderRestaurants();
  }

  init();
})();
