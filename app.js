(() => {
  "use strict";

  const CITY_PRESETS = {
    "all-us": { label: "All US (Nationwide)", lat: 39.5, lng: -98.35, zoom: 4, isNationwide: true },
    champaign: { label: "Champaign–Urbana, IL", lat: 40.1106, lng: -88.2284, zoom: 13, radius: "15" },
    chicago: { label: "Chicago, IL", lat: 41.895, lng: -87.645, zoom: 12, radius: "15" },
    nyc: { label: "New York, NY", lat: 40.725, lng: -73.988, zoom: 12, radius: "15" },
    la: { label: "Los Angeles, CA", lat: 34.083, lng: -118.365, zoom: 12, radius: "15" },
    sf: { label: "San Francisco, CA", lat: 37.78, lng: -122.425, zoom: 13, radius: "15" },
    austin: { label: "Austin, TX", lat: 30.258, lng: -97.752, zoom: 13, radius: "15" },
    seattle: { label: "Seattle, WA", lat: 47.661, lng: -122.355, zoom: 12, radius: "15" },
    boston: { label: "Boston & Cambridge, MA", lat: 42.357, lng: -71.087, zoom: 12, radius: "15" },
    dc: { label: "Washington, DC", lat: 38.91, lng: -77.031, zoom: 12, radius: "15" },
    denver: { label: "Denver, CO", lat: 39.752, lng: -105.01, zoom: 12, radius: "15" },
    miami: { label: "Miami & Beach, FL", lat: 25.75, lng: -80.19, zoom: 12, radius: "15" },
    philly: { label: "Philadelphia, PA", lat: 39.95, lng: -75.165, zoom: 13, radius: "15" },
    portland: { label: "Portland, OR", lat: 45.54, lng: -122.675, zoom: 12, radius: "15" },
    vegas: { label: "Las Vegas, NV", lat: 36.145, lng: -115.16, zoom: 12, radius: "15" }
  };

  const ZIP_ANCHORS = {
    "61820": { label: "Champaign · 61820", lat: 40.1112, lng: -88.2345 },
    "61801": { label: "Urbana · 61801", lat: 40.1095, lng: -88.2115 },
    "60611": { label: "Chicago · 60611", lat: 41.8925, lng: -87.6215 },
    "60622": { label: "Chicago · 60622", lat: 41.903, lng: -87.676 },
    "60657": { label: "Chicago · 60657", lat: 41.94, lng: -87.649 },
    "10001": { label: "New York · 10001", lat: 40.7506, lng: -73.9971 },
    "10003": { label: "New York · 10003", lat: 40.731, lng: -73.989 },
    "10014": { label: "New York · 10014", lat: 40.7339, lng: -74.0054 },
    "90046": { label: "Los Angeles · 90046", lat: 34.098, lng: -118.362 },
    "92104": { label: "San Diego · 92104", lat: 32.755, lng: -117.136 },
    "94110": { label: "San Francisco · 94110", lat: 37.748, lng: -122.415 },
    "94704": { label: "Berkeley · 94704", lat: 37.871, lng: -122.272 },
    "78704": { label: "Austin · 78704", lat: 30.244, lng: -97.762 },
    "76104": { label: "Fort Worth · 76104", lat: 32.732, lng: -97.339 },
    "77004": { label: "Houston · 77004", lat: 29.736, lng: -95.382 },
    "98103": { label: "Seattle · 98103", lat: 47.669, lng: -122.343 },
    "97210": { label: "Portland · 97210", lat: 45.526, lng: -122.698 },
    "02116": { label: "Boston · 02116", lat: 42.349, lng: -71.076 },
    "02139": { label: "Cambridge · 02139", lat: 42.364, lng: -71.101 },
    "20009": { label: "Washington, DC · 20009", lat: 38.919, lng: -77.037 },
    "21201": { label: "Baltimore · 21201", lat: 39.299, lng: -76.623 },
    "80203": { label: "Denver · 80203", lat: 39.731, lng: -104.983 },
    "84101": { label: "Salt Lake City · 84101", lat: 40.749, lng: -111.898 },
    "85016": { label: "Phoenix · 85016", lat: 33.509, lng: -112.027 },
    "89104": { label: "Las Vegas · 89104", lat: 36.158, lng: -115.154 },
    "19107": { label: "Philadelphia · 19107", lat: 39.95, lng: -75.158 },
    "19103": { label: "Philadelphia · 19103", lat: 39.951, lng: -75.17 },
    "15224": { label: "Pittsburgh · 15224", lat: 40.465, lng: -79.951 },
    "30312": { label: "Atlanta · 30312", lat: 33.748, lng: -84.371 },
    "33139": { label: "Miami Beach · 33139", lat: 25.77, lng: -80.137 },
    "37204": { label: "Nashville · 37204", lat: 36.122, lng: -86.774 },
    "48223": { label: "Detroit · 48223", lat: 42.405, lng: -83.235 },
    "53704": { label: "Madison · 53704", lat: 43.091, lng: -89.354 },
    "43201": { label: "Columbus · 43201", lat: 39.982, lng: -83.004 },
    "70115": { label: "New Orleans · 70115", lat: 29.928, lng: -90.106 },
    "55104": { label: "St. Paul · 55104", lat: 44.953, lng: -93.149 },
    "27608": { label: "Raleigh · 27608", lat: 35.806, lng: -78.648 }
  };

  const SECTION_ORDER = [
    "Entrees",
    "Appetizers & Small Plates",
    "Sides",
    "Desserts & Drinks"
  ];

  const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const STORAGE_SAVED_KEY = "vegindex_saved_ids_v2";
  const STORAGE_FLAGS_KEY = "vegindex_flagged_reports_v2";
  const STORAGE_GPLACES_KEY = "vegindex_gplaces_v1";
  const GPLACES_TTL_MS = 24 * 60 * 60 * 1000;

  const FALLBACK_SVG =
    "data:image/svg+xml;charset=UTF-8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#d8ebe0"/>
            <stop offset="100%" stop-color="#f4e7d9"/>
          </linearGradient>
        </defs>
        <rect width="400" height="300" fill="url(#g)"/>
        <text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" font-size="58">🥗</text>
      </svg>`
    );

  const state = {
    restaurants: [],
    activeCityKey: "all-us",
    anchor: { ...CITY_PRESETS["all-us"] },
    searchQuery: "",
    diet: "any",
    minEntrees: 1,
    cuisines: new Set(),
    prices: new Set(),
    maxDistance: "all",
    openNowOnly: false,
    proteinOnly: false,
    noBrothOnly: false,
    modifiableOnly: false,
    sortBy: "entrees",
    activeView: "list",
    previousView: "list",
    selectedId: null,
    detailFilter: "all",
    highlightedMapId: null,
    mapPreviewId: null,
    mapPreviewTab: "overview",
    mapBounds: null,
    mapsApiKey: "",
    placesEnabled: false,
    googleCache: loadJsonStorage(STORAGE_GPLACES_KEY, {}),
    savedIds: new Set(loadJsonStorage(STORAGE_SAVED_KEY, []))
  };

  let leafletMap = null;
  let markerLayer = null;
  let googleMap = null;
  let googleInfoWindow = null;
  let googleScriptPromise = null;
  let cardObserver = null;
  const inflightPlaces = new Set();
  const markersById = new Map();

  // ==================== STORAGE & SAFE UTILS ====================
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
    if (typeof url === "string" && url.startsWith("/api/")) {
      return url;
    }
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

  const enrichQueue = [];

  function getCachedGoogle(id) {
    const entry = state.googleCache[id];
    if (!entry || !entry.found) return null;
    if (Date.now() - (entry.ts || 0) > GPLACES_TTL_MS) return null;
    return entry;
  }

  function getRestaurantPhoto(r) {
    const g = getCachedGoogle(r.id);
    if (g && g.photoUrl) return safeUrl(g.photoUrl);
    return safeUrl(r.imageUrl || FALLBACK_SVG);
  }

  function pumpEnrichQueue() {
    while (inflightPlaces.size < 4 && enrichQueue.length > 0) {
      const r = enrichQueue.shift();
      if (!r || getCachedGoogle(r.id) || inflightPlaces.has(r.id)) continue;

      inflightPlaces.add(r.id);
      const q = `${r.name}, ${r.address}`;
      fetch(`/api/place-info?q=${encodeURIComponent(q)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!data || !data.found) return;
          state.googleCache[r.id] = { ...data, ts: Date.now() };
          saveJsonStorage(STORAGE_GPLACES_KEY, state.googleCache);
          updateEnrichedElements(r, data);
        })
        .catch(() => {})
        .finally(() => {
          inflightPlaces.delete(r.id);
          pumpEnrichQueue();
        });
    }
  }

  function enrichRestaurantWithGoogle(r) {
    if (!state.placesEnabled || !r) return;
    if (getCachedGoogle(r.id) || inflightPlaces.has(r.id)) return;
    if (enrichQueue.some((item) => item.id === r.id)) return;
    enrichQueue.push(r);
    pumpEnrichQueue();
  }

  function updateEnrichedElements(r, g) {
    if (g.photoUrl) {
      document.querySelectorAll(`[data-photo-id="${r.id}"]`).forEach((img) => {
        if (img.getAttribute("src") !== g.photoUrl) {
          img.setAttribute("src", g.photoUrl);
        }
      });
    }
    if (typeof g.rating === "number") {
      const countText = g.userRatingCount ? ` (${g.userRatingCount.toLocaleString()})` : "";
      document.querySelectorAll(`[data-rating-id="${r.id}"]`).forEach((el) => {
        el.textContent = `★ ${g.rating.toFixed(1)}${countText}`;
        el.classList.remove("hidden");
      });
    }
  }

  function observeVisibleCards() {
    if (!state.placesEnabled || typeof IntersectionObserver === "undefined") return;
    if (!cardObserver) {
      cardObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute("data-observe-id");
            const r = state.restaurants.find((item) => item.id === id);
            if (r) enrichRestaurantWithGoogle(r);
            cardObserver.unobserve(entry.target);
          });
        },
        { rootMargin: "120px" }
      );
    }
    document.querySelectorAll("[data-observe-id]").forEach((el) => {
      cardObserver.observe(el);
    });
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

  // ==================== HOURS & OPEN/CLOSED STATUS ====================
  function formatTime12(hhmm) {
    const [hStr, mStr] = (hhmm || "11:00").split(":");
    let h = parseInt(hStr, 10);
    const m = mStr || "00";
    const suffix = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return m === "00" ? `${h}:00 ${suffix}` : `${h}:${m} ${suffix}`;
  }

  function parseMinutes(hhmm) {
    const [h, m] = (hhmm || "00:00").split(":").map((n) => parseInt(n, 10));
    return h * 60 + (m || 0);
  }

  function getOpenStatus(restaurant) {
    const hours = restaurant.hours || { open: "11:00", close: "21:30", days: [0, 1, 2, 3, 4, 5, 6] };
    const now = new Date();
    const today = now.getDay();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const openMin = parseMinutes(hours.open);
    const closeMin = parseMinutes(hours.close);
    const openToday = hours.days.includes(today);

    if (openToday && nowMin >= openMin && nowMin < closeMin) {
      return {
        isOpen: true,
        label: "Open",
        detail: `Closes ${formatTime12(hours.close)}`
      };
    }

    if (openToday && nowMin < openMin) {
      return {
        isOpen: false,
        label: "Closed",
        detail: `Opens ${formatTime12(hours.open)}`
      };
    }

    // Find next open day
    for (let offset = 1; offset <= 7; offset++) {
      const nextDay = (today + offset) % 7;
      if (hours.days.includes(nextDay)) {
        const dayPrefix = offset === 1 ? "Tomorrow" : DAY_NAMES[nextDay];
        return {
          isOpen: false,
          label: "Closed",
          detail: `Opens ${dayPrefix} ${formatTime12(hours.open)}`
        };
      }
    }

    return { isOpen: false, label: "Closed", detail: "Check hours" };
  }

  // ==================== METRICS & FILTERING ====================
  function getMetrics(restaurant) {
    const items = restaurant.menuItems || [];
    const entrees = items.filter((i) => i.section === "Entrees");
    const veganItems = items.filter((i) => i.diet === "vegan");
    const vegItems = items.filter((i) => i.diet === "vegetarian");
    const veganEntrees = entrees.filter((i) => i.diet === "vegan");
    const proteinItems = items.filter((i) => i.hasProtein);
    const modifiableItems = items.filter((i) => i.modifiableToVegan);

    const distanceMi = state.anchor.isNationwide
      ? null
      : haversineMiles(state.anchor.lat, state.anchor.lng, restaurant.lat, restaurant.lng);

    return {
      totalItems: items.length,
      entreeCount: entrees.length,
      veganEntreeCount: veganEntrees.length,
      veganCount: veganItems.length,
      vegOnlyCount: vegItems.length,
      proteinCount: proteinItems.length,
      hasModifiable: modifiableItems.length > 0,
      distanceMi,
      openStatus: getOpenStatus(restaurant)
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

  function getFilteredRestaurants(useMapBounds = false) {
    const q = state.searchQuery.trim().toLowerCase();

    const matched = state.restaurants
      .map((r) => ({
        restaurant: r,
        metrics: getMetrics(r),
        matchedDishes: getMatchedDishes(r, q)
      }))
      .filter(({ restaurant: r, metrics: m, matchedDishes }) => {
        if (useMapBounds && state.mapBounds) {
          if (!state.mapBounds.contains([r.lat, r.lng])) {
            return false;
          }
        }

        if (state.maxDistance !== "all" && m.distanceMi !== null) {
          if (m.distanceMi > Number(state.maxDistance)) return false;
        }

        if (state.cuisines.size > 0 && !state.cuisines.has(r.cuisine)) {
          return false;
        }

        if (state.prices.size > 0 && !state.prices.has(r.priceTier)) {
          return false;
        }

        if (state.openNowOnly && !m.openStatus.isOpen) return false;
        if (state.proteinOnly && !r.hasPlantProtein) return false;
        if (state.noBrothOnly && !r.noMeatBroth) return false;
        if (state.modifiableOnly && !m.hasModifiable) return false;

        if (state.diet === "vegan") {
          if (m.veganEntreeCount < state.minEntrees) return false;
        } else {
          if (m.entreeCount < state.minEntrees) return false;
        }

        if (q) {
          const cityState = `${r.city}, ${r.state}`.toLowerCase();
          const metaMatch =
            r.name.toLowerCase().includes(q) ||
            r.cuisine.toLowerCase().includes(q) ||
            r.neighborhood.toLowerCase().includes(q) ||
            r.address.toLowerCase().includes(q) ||
            cityState.includes(q) ||
            r.city.toLowerCase().includes(q) ||
            r.state.toLowerCase().includes(q);
          if (!metaMatch && matchedDishes.length === 0) return false;
        }

        return true;
      });

    matched.sort((a, b) => {
      switch (state.sortBy) {
        case "distance":
          if (a.metrics.distanceMi === null || b.metrics.distanceMi === null) {
            return b.metrics.entreeCount - a.metrics.entreeCount;
          }
          return a.metrics.distanceMi - b.metrics.distanceMi;
        case "vegan":
          return (
            b.metrics.veganEntreeCount - a.metrics.veganEntreeCount ||
            b.metrics.veganCount - a.metrics.veganCount
          );
        case "protein":
          return (
            b.metrics.proteinCount - a.metrics.proteinCount ||
            b.metrics.entreeCount - a.metrics.entreeCount
          );
        case "price":
          return (
            priceValue(a.restaurant.priceTier) - priceValue(b.restaurant.priceTier) ||
            b.metrics.entreeCount - a.metrics.entreeCount
          );
        case "entrees":
        default:
          return (
            b.metrics.entreeCount - a.metrics.entreeCount ||
            b.metrics.veganEntreeCount - a.metrics.veganEntreeCount
          );
      }
    });

    return matched;
  }

  // ==================== LIST VIEW RENDERING ====================
  function renderCuisineControls() {
    const cuisines = Array.from(new Set(state.restaurants.map((r) => r.cuisine))).sort();

    // Right rail chips
    const container = document.getElementById("cuisineCheckboxes");
    container.innerHTML = cuisines
      .map((cuisine) => {
        const active = state.cuisines.has(cuisine) ? "is-active" : "";
        return `<button type="button" class="cuisine-chip ${active}" data-cuisine="${escapeHtml(cuisine)}">${escapeHtml(cuisine)}</button>`;
      })
      .join("");

    // Map top dropdown
    const mapCuisineSelect = document.getElementById("mapCuisineSelect");
    const currentVal = state.cuisines.size === 1 ? Array.from(state.cuisines)[0] : "all";
    mapCuisineSelect.innerHTML =
      `<option value="all">Cuisine: All</option>` +
      cuisines
        .map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`)
        .join("");
    mapCuisineSelect.value = currentVal;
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
    state.cuisines.forEach((c) => pills.push({ label: c, clear: `cuisine:${c}` }));
    state.prices.forEach((p) => pills.push({ label: `Price: ${p}`, clear: `price:${p}` }));
    if (state.maxDistance !== "all") {
      pills.push({ label: `Within ${state.maxDistance} mi`, clear: "distance" });
    }
    if (state.openNowOnly) pills.push({ label: "🟢 Open Now", clear: "openNow" });
    if (state.proteinOnly) pills.push({ label: "💪 Plant Protein", clear: "protein" });
    if (state.noBrothOnly) pills.push({ label: "🍲 No Meat Broth", clear: "noBroth" });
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
    const status = m.openStatus;
    const imgSrc = getRestaurantPhoto(r);
    const g = getCachedGoogle(r.id);
    const hasRating = g && typeof g.rating === "number";
    const ratingText = hasRating
      ? `★ ${g.rating.toFixed(1)}${g.userRatingCount ? ` (${g.userRatingCount.toLocaleString()})` : ""}`
      : "";

    const distancePill =
      m.distanceMi !== null
        ? `<span class="distance-pill">${m.distanceMi.toFixed(1)} mi</span>`
        : `<span class="distance-pill">${escapeHtml(r.state)}</span>`;

    const matchedHtml =
      matchedDishes && matchedDishes.length > 0
        ? `<div class="matched-dishes"><strong>Matches:</strong> ${matchedDishes
            .slice(0, 3)
            .map((d) => `${d.diet === "vegan" ? "🌱" : "🥦"} ${escapeHtml(d.name)}`)
            .join(" · ")}${matchedDishes.length > 3 ? ` (+${matchedDishes.length - 3} more)` : ""}</div>`
        : "";

    return `
      <article
        class="restaurant-card"
        tabindex="0"
        role="button"
        data-open-detail="${escapeHtml(r.id)}"
        data-observe-id="${escapeHtml(r.id)}"
        aria-label="Open ${escapeHtml(r.name)} menu"
      >
        <div class="card-photo-wrap">
          <img
            class="card-photo"
            data-photo-id="${escapeHtml(r.id)}"
            src="${imgSrc}"
            alt="${escapeHtml(r.name)} dish"
            loading="lazy"
            onerror="this.onerror=null;this.src='${FALLBACK_SVG}';"
          />
        </div>

        <div class="card-content">
          <div class="card-header">
            <div class="card-title-block">
              <h3>${escapeHtml(r.name)}</h3>
              <div class="card-subtitle">
                <span class="city-tag">${escapeHtml(r.city)}, ${escapeHtml(r.state)}</span>
                <span>${escapeHtml(r.neighborhood)}</span>
                <span>·</span>
                <span>${escapeHtml(r.cuisine)}</span>
                <span>·</span>
                <span>${escapeHtml(r.priceTier)}</span>
                <span class="rating-pill ${hasRating ? "" : "hidden"}" data-rating-id="${escapeHtml(r.id)}">${escapeHtml(ratingText)}</span>
              </div>
            </div>

            <div class="card-right-meta">
              ${distancePill}
              <button
                type="button"
                class="save-btn ${isSaved ? "is-saved" : ""}"
                data-toggle-save="${escapeHtml(r.id)}"
                aria-label="${isSaved ? "Remove from favorites" : "Add to favorites"}"
                aria-pressed="${isSaved}"
              >
                ${isSaved ? "♥" : "♡"}
              </button>
            </div>
          </div>

          <div class="status-line">
            <span class="status-pill ${status.isOpen ? "is-open" : "is-closed"}">
              <span class="status-dot" aria-hidden="true"></span>
              ${escapeHtml(status.label)}
            </span>
            <span class="status-hours">· ${escapeHtml(status.detail)}</span>
          </div>

          <div class="metrics-row">
            <span class="entree-hero-badge">
              🍽️ ${m.entreeCount} ${m.entreeCount === 1 ? "Entree" : "Entrees"}
            </span>
            <div class="secondary-symbols">
              <span class="badge badge-vegan">🌱 ${m.veganCount} Vegan</span>
              ${m.vegOnlyCount > 0 ? `<span class="badge badge-veg">🥦 ${m.vegOnlyCount} Veg</span>` : ""}
              ${r.hasPlantProtein ? `<span class="badge badge-protein">💪 ${m.proteinCount} Protein</span>` : ""}
            </div>
          </div>

          ${matchedHtml}
        </div>
      </article>
    `;
  }

  function renderRestaurants() {
    const listEl = document.getElementById("restaurantList");
    const summaryEl = document.getElementById("resultsSummary");
    const matches = getFilteredRestaurants(false);

    renderActiveFiltersBar();

    const scopeLabel = state.anchor.isNationwide ? "across the U.S." : `near ${state.anchor.label}`;
    summaryEl.textContent = `Showing ${matches.length} ${matches.length === 1 ? "restaurant" : "restaurants"} ${scopeLabel}`;

    if (matches.length === 0) {
      listEl.innerHTML = `
        <div class="info-card">
          <h3>No restaurants match those filters</h3>
          <p style="margin: 8px 0 14px;color:var(--ink-muted);">Try switching back to All US, lowering minimum entrees, or clearing a filter.</p>
          <button type="button" class="btn btn-primary btn-sm" id="emptyResetBtn">Reset All Filters</button>
        </div>
      `;
      const btn = document.getElementById("emptyResetBtn");
      if (btn) btn.addEventListener("click", resetAllFilters);
      return;
    }

    listEl.innerHTML = matches.map(buildRestaurantCardHtml).join("");
    observeVisibleCards();
  }

  // ==================== MAP VIEW RENDERING (GOOGLE MAPS + LEAFLET FALLBACK) ====================
  function loadGoogleMapsScript(apiKey) {
    if (window.google && window.google.maps) return Promise.resolve();
    if (googleScriptPromise) return googleScriptPromise;
    googleScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&v=weekly`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Google Maps script failed"));
      document.head.appendChild(script);
    });
    return googleScriptPromise;
  }

  function panMapTo(lat, lng, zoom) {
    if (googleMap) {
      googleMap.panTo({ lat, lng });
      if (zoom) googleMap.setZoom(zoom);
    } else if (leafletMap) {
      leafletMap.setView([lat, lng], zoom || leafletMap.getZoom(), { animate: true });
    }
  }

  function getCurrentMapBounds() {
    if (googleMap) {
      const b = googleMap.getBounds();
      if (!b) return null;
      return {
        contains: ([lat, lng]) => b.contains({ lat, lng })
      };
    }
    if (leafletMap) {
      return leafletMap.getBounds();
    }
    return null;
  }

  function ensureMapInitialized() {
    if (state.mapsApiKey && !googleMap) {
      window.gm_authFailure = () => {
        console.warn("VegIndex: Google Maps key rejected (check HTTP referrer or billing). Falling back to OpenStreetMap.");
        googleMap = null;
        state.mapsApiKey = "";
        const mapEl = document.getElementById("leafletMap");
        if (mapEl) mapEl.innerHTML = "";
        initLeafletFallback();
        if (state.activeView === "map") renderMapView();
      };

      loadGoogleMapsScript(state.mapsApiKey)
        .then(() => {
          if (googleMap) return;
          const el = document.getElementById("leafletMap");
          if (!el || !(window.google && window.google.maps)) return;
          googleMap = new window.google.maps.Map(el, {
            center: { lat: state.anchor.lat, lng: state.anchor.lng },
            zoom: state.anchor.zoom || 4,
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: true
          });
          googleInfoWindow = new window.google.maps.InfoWindow();
          if (state.activeView === "map") renderMapView();
        })
        .catch(() => {
          // Fall back to Leaflet if Google Maps script fails
          initLeafletFallback();
          if (state.activeView === "map") renderMapView();
        });
      return;
    }

    if (!state.mapsApiKey) {
      initLeafletFallback();
    }
  }

  function initLeafletFallback() {
    if (leafletMap || googleMap || typeof L === "undefined") return;

    leafletMap = L.map("leafletMap", {
      center: [state.anchor.lat, state.anchor.lng],
      zoom: state.anchor.zoom || 4,
      zoomControl: true
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
      maxZoom: 19
    }).addTo(leafletMap);

    markerLayer = L.layerGroup().addTo(leafletMap);
  }

  function buildMapCardHtml({ restaurant: r, metrics: m }) {
    const status = m.openStatus;
    const isHighlighted = state.highlightedMapId === r.id;
    const imgSrc = getRestaurantPhoto(r);
    const g = getCachedGoogle(r.id);
    const hasRating = g && typeof g.rating === "number";

    return `
      <div
        class="map-card ${isHighlighted ? "is-highlighted" : ""}"
        data-map-card="${escapeHtml(r.id)}"
        data-observe-id="${escapeHtml(r.id)}"
      >
        <div>
          <h4 class="map-card-title">${escapeHtml(r.name)}</h4>
          <div class="map-card-meta">
            ${escapeHtml(r.cuisine)} · ${escapeHtml(r.priceTier)} · ${escapeHtml(r.city)}, ${escapeHtml(r.state)}
          </div>
          <div class="map-card-meta">${escapeHtml(r.address)}</div>
          <div class="status-line" style="font-size:0.78rem;margin-top:3px;">
            <span class="status-pill ${status.isOpen ? "is-open" : "is-closed"}">
              <span class="status-dot" aria-hidden="true"></span>
              ${escapeHtml(status.label)}
            </span>
            <span class="status-hours">· ${escapeHtml(status.detail)}</span>
            <span class="rating-pill ${hasRating ? "" : "hidden"}" data-rating-id="${escapeHtml(r.id)}">
              ${hasRating ? `★ ${g.rating.toFixed(1)}` : ""}
            </span>
          </div>
          <div class="map-card-badges">
            <span class="map-entree-chip">🍽️ ${m.entreeCount} Entrees</span>
            <span class="badge badge-vegan" style="font-size:0.73rem;padding:2px 7px;">🌱 ${m.veganCount} Vegan</span>
            ${r.hasPlantProtein ? `<span class="badge badge-protein" style="font-size:0.73rem;padding:2px 7px;">💪 Protein</span>` : ""}
          </div>
        </div>
        <div class="map-card-thumb">
          <img
            data-photo-id="${escapeHtml(r.id)}"
            src="${imgSrc}"
            alt="${escapeHtml(r.name)}"
            loading="lazy"
            onerror="this.onerror=null;this.src='${FALLBACK_SVG}';"
          />
        </div>
      </div>
    `;
  }

  function buildMapPopupHtml(r, m) {
    const status = m.openStatus;
    const imgSrc = getRestaurantPhoto(r);
    const g = getCachedGoogle(r.id);
    const ratingHtml =
      g && typeof g.rating === "number"
        ? `<span style="font-size:12px;font-weight:700;color:#7c4a03;margin-left:6px;">★ ${g.rating.toFixed(1)}</span>`
        : "";
    return `
      <div class="map-popup">
        <img data-photo-id="${escapeHtml(r.id)}" src="${imgSrc}" alt="${escapeHtml(r.name)}" onerror="this.onerror=null;this.src='${FALLBACK_SVG}';" />
        <h4>${escapeHtml(r.name)}${ratingHtml}</h4>
        <div style="font-size:12px;color:#516157;margin-bottom:4px;">${escapeHtml(r.cuisine)} · ${escapeHtml(r.priceTier)} · ${escapeHtml(r.city)}, ${escapeHtml(r.state)}</div>
        <div style="font-size:12px;font-weight:700;color:${status.isOpen ? "#15803d" : "#c81e1e"};margin-bottom:6px;">
          ● ${escapeHtml(status.label)} · ${escapeHtml(status.detail)}
        </div>
        <div style="font-size:12px;font-weight:700;margin-bottom:8px;">
          🍽️ ${m.entreeCount} Entrees · 🌱 ${m.veganCount} Vegan
        </div>
        <button type="button" class="btn btn-primary btn-sm btn-full" data-open-detail="${escapeHtml(r.id)}">
          View Full Menu →
        </button>
      </div>
    `;
  }

  function buildGooglePinIcon(entreeCount, isOpen, isActive) {
    const bg = isActive ? "#c85a20" : isOpen ? "#157a55" : "#64748b";
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="44" height="28" viewBox="0 0 44 28">
      <rect x="1" y="1" width="42" height="24" rx="12" fill="${bg}" stroke="#ffffff" stroke-width="2"/>
      <text x="22" y="17" text-anchor="middle" fill="#ffffff" font-family="Arial,sans-serif" font-size="11" font-weight="700">${entreeCount}E</text>
    </svg>`;
    return {
      url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg),
      scaledSize: new window.google.maps.Size(44, 28),
      anchor: new window.google.maps.Point(22, 14)
    };
  }

  function renderMapView() {
    ensureMapInitialized();
    const matches = getFilteredRestaurants(Boolean(state.mapBounds));
    const listEl = document.getElementById("mapCardsList");
    const countEl = document.getElementById("mapResultsCount");

    countEl.textContent = `${matches.length} ${matches.length === 1 ? "place" : "places"}`;
    document.getElementById("mapBoundsBanner").classList.toggle("hidden", !state.mapBounds);

    if (matches.length === 0) {
      listEl.innerHTML = `
        <div style="padding:20px;">
          <p style="margin:0 0 10px;font-weight:600;">No VegIndex restaurants in this area/filter.</p>
          <button type="button" class="btn btn-outline btn-sm" id="mapResetBtn">Show All Places</button>
        </div>
      `;
      const mapResetBtn = document.getElementById("mapResetBtn");
      if (mapResetBtn) {
        mapResetBtn.addEventListener("click", () => {
          state.mapBounds = null;
          resetAllFilters();
        });
      }
    } else {
      listEl.innerHTML = matches.map(buildMapCardHtml).join("");
      observeVisibleCards();
    }

    if (googleMap && window.google && window.google.maps) {
      markersById.forEach((m) => m.setMap(null));
      markersById.clear();

      matches.forEach(({ restaurant: r, metrics: m }) => {
        const marker = new window.google.maps.Marker({
          position: { lat: r.lat, lng: r.lng },
          map: googleMap,
          title: r.name,
          icon: buildGooglePinIcon(m.entreeCount, m.openStatus.isOpen, state.highlightedMapId === r.id)
        });

        marker.addListener("click", () => {
          openMapPreview(r.id);
        });

        markersById.set(r.id, marker);
      });
    } else if (leafletMap && markerLayer) {
      markerLayer.clearLayers();
      markersById.clear();

      matches.forEach(({ restaurant: r, metrics: m }) => {
        const status = m.openStatus;
        const iconHtml = `<div class="veg-pin ${status.isOpen ? "" : "is-closed"} ${
          state.highlightedMapId === r.id ? "is-active" : ""
        }">🍽️ ${m.entreeCount}</div>`;

        const marker = L.marker([r.lat, r.lng], {
          icon: L.divIcon({
            className: "",
            html: iconHtml,
            iconSize: [52, 26],
            iconAnchor: [26, 13]
          })
        });

        marker.on("click", () => {
          openMapPreview(r.id);
        });
        marker.addTo(markerLayer);
        markersById.set(r.id, marker);
      });
    }

    syncMapFilterControls();
    renderMapPreviewPanel();
  }

  function openMapPreview(id) {
    const r = state.restaurants.find((x) => x.id === id);
    if (!r) return;
    state.highlightedMapId = id;
    state.mapPreviewId = id;
    enrichRestaurantWithGoogle(r);

    const currentZoom = googleMap ? googleMap.getZoom() : leafletMap ? leafletMap.getZoom() : 12;
    panMapTo(r.lat, r.lng, Math.max(currentZoom || 12, 13));
    renderMapView();
    if (leafletMap) {
      setTimeout(() => leafletMap.invalidateSize(), 60);
    }
  }

  function closeMapPreview() {
    state.mapPreviewId = null;
    state.highlightedMapId = null;
    renderMapView();
    if (leafletMap) {
      setTimeout(() => leafletMap.invalidateSize(), 60);
    }
  }

  function renderMapPreviewPanel() {
    const splitEl = document.getElementById("mapSplitContainer");
    const panelEl = document.getElementById("mapPreviewPanel");
    if (!splitEl || !panelEl) return;

    if (!state.mapPreviewId) {
      splitEl.classList.remove("has-preview");
      panelEl.classList.add("hidden");
      panelEl.innerHTML = "";
      return;
    }

    const r = state.restaurants.find((x) => x.id === state.mapPreviewId);
    if (!r) {
      splitEl.classList.remove("has-preview");
      panelEl.classList.add("hidden");
      return;
    }

    splitEl.classList.add("has-preview");
    panelEl.classList.remove("hidden");

    const m = getMetrics(r);
    const status = m.openStatus;
    const isSaved = state.savedIds.has(r.id);
    const imgSrc = getRestaurantPhoto(r);
    const g = getCachedGoogle(r.id);
    const hasRating = g && typeof g.rating === "number";
    const ratingText = hasRating
      ? `★ ${g.rating.toFixed(1)}${g.userRatingCount ? ` (${g.userRatingCount.toLocaleString()})` : ""}`
      : "";

    const mapsUrl =
      (g && g.googleMapsUri) ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${r.name}, ${r.address}`
      )}`;

    const reserveActionHtml =
      r.reservationRequired && r.reservationUrl
        ? `
          <a class="preview-action-item" href="${safeUrl(r.reservationUrl)}" target="_blank" rel="noopener noreferrer">
            <span class="preview-action-circle">📅</span>
            <span>Reserve</span>
          </a>
        `
        : `
          <div class="preview-action-item is-muted" title="No reservation needed — Walk-in only">
            <span class="preview-action-circle">🚶</span>
            <span>Walk-in</span>
          </div>
        `;

    let tabBodyHtml = "";
    if (state.mapPreviewTab === "menu") {
      const grouped = {};
      SECTION_ORDER.forEach((sec) => {
        grouped[sec] = [];
      });
      (r.menuItems || []).forEach((item) => {
        const sec = grouped[item.section] ? item.section : "Entrees";
        grouped[sec].push(item);
      });

      tabBodyHtml = SECTION_ORDER.filter((sec) => grouped[sec].length > 0)
        .map((sec) => {
          const rows = grouped[sec]
            .map((item) => {
              const emoji = item.diet === "vegan" ? "🌱" : "🥦";
              return `
                <div class="preview-menu-item">
                  <div style="font-weight:700;">${emoji} ${escapeHtml(item.name)}</div>
                  <div style="font-size:0.78rem;color:var(--ink-muted);margin-top:2px;">
                    ${item.diet === "vegan" ? "Vegan" : "Vegetarian"}${
                item.hasProtein ? ` · 💪 ${escapeHtml(item.proteinSource)}` : ""
              }${item.modifiableToVegan ? " · ✏️ Vegan-Modifiable" : ""}
                  </div>
                  ${item.notes ? `<div style="font-size:0.78rem;color:var(--ink-muted);margin-top:2px;">${escapeHtml(item.notes)}</div>` : ""}
                </div>
              `;
            })
            .join("");

          return `
            <div>
              <h4 style="margin:4px 0 6px;color:var(--emerald-dark);font-size:0.86rem;text-transform:uppercase;letter-spacing:0.04em;">
                ${sec === "Entrees" ? "🍽️ " : ""}${escapeHtml(sec)} (${grouped[sec].length})
              </h4>
              ${rows}
            </div>
          `;
        })
        .join("");
    } else {
      tabBodyHtml = `
        <div class="metrics-row">
          <span class="entree-hero-badge">🍽️ ${m.entreeCount} Entrees</span>
          <span class="badge badge-vegan">🌱 ${m.veganCount} Vegan</span>
          ${m.vegOnlyCount > 0 ? `<span class="badge badge-veg">🥦 ${m.vegOnlyCount} Veg</span>` : ""}
          ${r.hasPlantProtein ? `<span class="badge badge-protein">💪 ${m.proteinCount} Protein</span>` : ""}
        </div>

        <div class="preview-info-row">
          <span>📍</span>
          <span>${escapeHtml(r.address)}</span>
        </div>

        <div class="preview-info-row">
          <span>🕒</span>
          <span>
            <strong style="color:${status.isOpen ? "var(--open-green)" : "var(--closed-red)"};">${escapeHtml(
        status.label
      )}</strong> · ${escapeHtml(status.detail)}
          </span>
        </div>

        <div class="preview-info-row">
          <span>🍲</span>
          <span>${escapeHtml(r.kitchenNotes || "Menu items audited for plant-based clarity.")}</span>
        </div>

        <div class="preview-info-row">
          <span>${r.reservationRequired ? "📅" : "🚶"}</span>
          <span>${
            r.reservationRequired
              ? `Reservations via <strong>${escapeHtml(r.reservationPlatform)}</strong>`
              : "<strong>No reservation needed — Walk-in only</strong>"
          }</span>
        </div>
      `;
    }

    panelEl.innerHTML = `
      <div class="preview-photo-banner">
        <img
          data-photo-id="${escapeHtml(r.id)}"
          src="${imgSrc}"
          alt="${escapeHtml(r.name)}"
          onerror="this.onerror=null;this.src='${FALLBACK_SVG}';"
        />
        <button type="button" class="preview-close-btn" id="closeMapPreviewBtn" aria-label="Close preview">✕</button>
      </div>

      <div class="preview-header">
        <h2>${escapeHtml(r.name)}</h2>
        <div class="card-subtitle">
          <span class="rating-pill ${hasRating ? "" : "hidden"}" data-rating-id="${escapeHtml(r.id)}">${escapeHtml(ratingText)}</span>
          <span>${escapeHtml(r.cuisine)}</span>
          <span>·</span>
          <span>${escapeHtml(r.priceTier)}</span>
          <span>·</span>
          <span>${escapeHtml(r.city)}, ${escapeHtml(r.state)}</span>
        </div>
      </div>

      <div class="preview-tabs" role="tablist">
        <button type="button" class="preview-tab ${state.mapPreviewTab === "overview" ? "is-active" : ""}" data-preview-tab="overview">
          Overview
        </button>
        <button type="button" class="preview-tab ${state.mapPreviewTab === "menu" ? "is-active" : ""}" data-preview-tab="menu">
          Menu (${r.menuItems.length})
        </button>
      </div>

      <div class="preview-actions-row">
        <a class="preview-action-item" href="${mapsUrl}" target="_blank" rel="noopener noreferrer">
          <span class="preview-action-circle">🧭</span>
          <span>Directions</span>
        </a>
        <button type="button" class="preview-action-item ${isSaved ? "is-active" : ""}" data-toggle-save="${escapeHtml(r.id)}">
          <span class="preview-action-circle">${isSaved ? "♥" : "♡"}</span>
          <span>${isSaved ? "Saved" : "Save"}</span>
        </button>
        <a class="preview-action-item" href="${safeUrl(r.websiteUrl)}" target="_blank" rel="noopener noreferrer">
          <span class="preview-action-circle">🌐</span>
          <span>Website</span>
        </a>
        ${reserveActionHtml}
      </div>

      <div class="preview-body">
        ${tabBodyHtml}
        <button type="button" class="btn btn-primary btn-full" data-open-detail="${escapeHtml(r.id)}" style="margin-top:6px;">
          Open Full Restaurant Page →
        </button>
      </div>
    `;
  }

  function syncMapFilterControls() {
    const mapSearch = document.getElementById("mapSearchInput");
    if (mapSearch.value !== state.searchQuery) mapSearch.value = state.searchQuery;

    document.getElementById("mapEntreesSelect").value = String(state.minEntrees);
    document.getElementById("mapPriceSelect").value =
      state.prices.size === 1 ? Array.from(state.prices)[0] : "all";
    document.getElementById("mapCuisineSelect").value =
      state.cuisines.size === 1 ? Array.from(state.cuisines)[0] : "all";

    const locSelect = document.getElementById("mapLocationSelect");
    if (locSelect) {
      locSelect.value = CITY_PRESETS[state.activeCityKey] ? state.activeCityKey : "all-us";
    }

    document.getElementById("mapOpenNowBtn").classList.toggle("is-active", state.openNowOnly);
    document.getElementById("mapVeganBtn").classList.toggle("is-active", state.diet === "vegan");
    document.getElementById("mapProteinBtn").classList.toggle("is-active", state.proteinOnly);
  }

  // ==================== FAVORITES VIEW ====================
  function renderFavoritesView() {
    const savedEl = document.getElementById("savedList");
    updateSavedBadge();

    const saved = state.restaurants
      .filter((r) => state.savedIds.has(r.id))
      .map((r) => ({ restaurant: r, metrics: getMetrics(r), matchedDishes: [] }));

    if (saved.length === 0) {
      savedEl.innerHTML = `
        <div class="info-card">
          <h3>No favorite restaurants yet</h3>
          <p style="margin: 8px 0 14px;color:var(--ink-muted);">Tap the ♡ heart on any restaurant in List View or on its menu page to save it here.</p>
          <button type="button" class="btn btn-primary btn-sm" data-nav="list">Browse Restaurants</button>
        </div>
      `;
      return;
    }

    savedEl.innerHTML = saved.map(buildRestaurantCardHtml).join("");
    observeVisibleCards();
  }

  function updateSavedBadge() {
    document.getElementById("savedCountBadge").textContent = String(state.savedIds.size);
  }

  // ==================== FULL-PAGE RESTAURANT DETAIL VIEW ====================
  function openRestaurantPage(restaurantId) {
    const r = state.restaurants.find((item) => item.id === restaurantId);
    if (!r) return;

    if (state.activeView !== "restaurant") {
      state.previousView = state.activeView;
    }
    state.selectedId = r.id;
    state.detailFilter = "all";

    switchView("restaurant");
    renderRestaurantDetailPage();
  }

  function renderRestaurantDetailPage() {
    const r = state.restaurants.find((item) => item.id === state.selectedId);
    if (!r) return;

    enrichRestaurantWithGoogle(r);
    const m = getMetrics(r);
    const status = m.openStatus;
    const isSaved = state.savedIds.has(r.id);
    const imgSrc = getRestaurantPhoto(r);
    const g = getCachedGoogle(r.id);
    const hasRating = g && typeof g.rating === "number";
    const ratingText = hasRating
      ? `★ ${g.rating.toFixed(1)}${g.userRatingCount ? ` (${g.userRatingCount.toLocaleString()})` : ""}`
      : "";

    const mapsUrl =
      (g && g.googleMapsUri) ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${r.name}, ${r.address}`
      )}`;

    const items = (r.menuItems || []).filter((item) => {
      if (state.detailFilter === "vegan") return item.diet === "vegan";
      if (state.detailFilter === "protein") return item.hasProtein;
      if (state.detailFilter === "modifiable") return item.modifiableToVegan;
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
        const isEntrees = sec === "Entrees";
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
                  <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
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
          <div class="menu-section ${isEntrees ? "is-entrees-section" : ""}">
            <div class="menu-section-head">
              <h3>${isEntrees ? "🍽️ " : ""}${escapeHtml(sec)}</h3>
              <span class="meta">${grouped[sec].length} ${grouped[sec].length === 1 ? "dish" : "dishes"}</span>
            </div>
            ${rows}
          </div>
        `;
      })
      .join("");

    // Reservation Box vs Walk-in Only (NO link if walk-in)
    const reservationCardHtml =
      r.reservationRequired && r.reservationUrl
        ? `
          <div class="action-card is-reservation">
            <div>
              <h3>Table Reservations</h3>
              <p>Book ahead via <strong>${escapeHtml(r.reservationPlatform)}</strong>.</p>
            </div>
            <a
              class="btn btn-primary"
              href="${safeUrl(r.reservationUrl)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              Reserve on ${escapeHtml(r.reservationPlatform)} ↗
            </a>
          </div>
        `
        : `
          <div class="action-card is-walkin">
            <div>
              <h3>Reservations</h3>
              <p>Casual seating or counter service — simply walk in.</p>
            </div>
            <div class="walkin-status-tag">
              🚶 No reservation needed — Walk-in only
            </div>
          </div>
        `;

    const websiteCardHtml = `
      <div class="action-card">
        <div>
          <h3>Official Restaurant Website</h3>
          <p>Check full restaurant details, specials, or online ordering directly.</p>
        </div>
        <a
          class="btn btn-outline"
          href="${safeUrl(r.websiteUrl)}"
          target="_blank"
          rel="noopener noreferrer"
        >
          Visit Official Website ↗
        </a>
      </div>
    `;

    const backLabel =
      state.previousView === "map"
        ? "← Back to Map View"
        : state.previousView === "favorites"
        ? "← Back to Favorites"
        : "← Back to List View";

    document.getElementById("restaurantDetailPage").innerHTML = `
      <div class="detail-nav-bar">
        <button type="button" class="btn btn-outline btn-sm" id="backFromDetailBtn">${backLabel}</button>
        <div style="display:flex;gap:8px;">
          <button
            type="button"
            class="btn btn-outline btn-sm ${isSaved ? "is-saved" : ""}"
            id="detailPageSaveBtn"
          >
            ${isSaved ? "♥ Favorited" : "♡ Save to Favorites"}
          </button>
        </div>
      </div>

      <article class="detail-hero-card">
        <div class="detail-hero-banner">
          <img
            data-photo-id="${escapeHtml(r.id)}"
            src="${imgSrc}"
            alt="${escapeHtml(r.name)}"
            onerror="this.onerror=null;this.src='${FALLBACK_SVG}';"
          />
        </div>

        <div class="detail-hero-content">
          <div class="detail-title-row">
            <div>
              <h1>${escapeHtml(r.name)}</h1>
              <div class="card-subtitle" style="margin-top:6px;">
                <span class="city-tag">${escapeHtml(r.city)}, ${escapeHtml(r.state)}</span>
                <span>${escapeHtml(r.neighborhood)}</span>
                <span>·</span>
                <span>${escapeHtml(r.cuisine)}</span>
                <span>·</span>
                <span>${escapeHtml(r.priceTier)}</span>
                <span class="rating-pill ${hasRating ? "" : "hidden"}" data-rating-id="${escapeHtml(r.id)}">${escapeHtml(ratingText)}</span>
                ${m.distanceMi !== null ? `<span>· <strong>${m.distanceMi.toFixed(1)} mi</strong> away</span>` : ""}
              </div>
            </div>

            <div class="status-line">
              <span class="status-pill ${status.isOpen ? "is-open" : "is-closed"}">
                <span class="status-dot" aria-hidden="true"></span>
                ${escapeHtml(status.label)}
              </span>
              <span class="status-hours">· ${escapeHtml(status.detail)}</span>
            </div>
          </div>

          <div class="detail-address-row">
            <span>📍 ${escapeHtml(r.address)}</span>
            <a href="${mapsUrl}" target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a>
          </div>

          <div class="metrics-row">
            <span class="entree-hero-badge">🍽️ ${m.entreeCount} Qualifying Entrees</span>
            <span class="badge badge-vegan">🌱 ${m.veganCount} Vegan Dishes</span>
            ${m.vegOnlyCount > 0 ? `<span class="badge badge-veg">🥦 ${m.vegOnlyCount} Vegetarian Dishes</span>` : ""}
            ${r.hasPlantProtein ? `<span class="badge badge-protein">💪 ${m.proteinCount} Plant-Protein Dishes</span>` : ""}
            <span class="badge ${r.noMeatBroth ? "badge-vegan" : "badge-warn"}">
              ${r.noMeatBroth ? "🍲 Verified No Meat Broth" : "⚠️ Ask Server About Broth/Sauces"}
            </span>
          </div>

          <div class="detail-kitchen-note">
            <strong>Kitchen &amp; Dietary Notes</strong>
            <span>${escapeHtml(r.kitchenNotes || "Menu items audited for plant-based clarity.")}</span>
          </div>
        </div>
      </article>

      <section class="detail-menu-card">
        <div class="detail-menu-header">
          <div>
            <h2>Vegetarian &amp; Vegan Menu</h2>
            <p class="meta" style="margin:4px 0 0;">Every qualifying entree, appetizer, side, and dessert they offer.</p>
          </div>
          <div class="detail-filter-tabs" role="group" aria-label="Filter dish list">
            <button type="button" class="chip ${state.detailFilter === "all" ? "is-active" : ""}" data-detail-tab="all">
              All (${r.menuItems.length})
            </button>
            <button type="button" class="chip ${state.detailFilter === "vegan" ? "is-active" : ""}" data-detail-tab="vegan">
              🌱 Vegan (${m.veganCount})
            </button>
            <button type="button" class="chip ${state.detailFilter === "protein" ? "is-active" : ""}" data-detail-tab="protein">
              💪 Protein (${m.proteinCount})
            </button>
            <button type="button" class="chip ${state.detailFilter === "modifiable" ? "is-active" : ""}" data-detail-tab="modifiable">
              ✏️ Modifiable
            </button>
          </div>
        </div>

        ${sectionsHtml || '<p class="meta" style="margin-top:16px;">No dishes match that filter.</p>'}
      </section>

      <!-- Two Bottom Action Cards: Reservations + Official Website -->
      <section class="detail-bottom-actions">
        ${reservationCardHtml}
        ${websiteCardHtml}
      </section>

      <div class="detail-footer-meta">
        <span>Last Verified: <strong>${escapeHtml(r.lastVerifiedDate)}</strong></span>
        <button type="button" class="link-btn" id="detailFlagBtn">🚩 Flag a Menu Change</button>
      </div>
    `;

    document.getElementById("backFromDetailBtn").addEventListener("click", () => {
      switchView(state.previousView || "list");
    });

    document.getElementById("detailPageSaveBtn").addEventListener("click", () => {
      toggleSaved(r.id);
      renderRestaurantDetailPage();
    });

    document.getElementById("detailFlagBtn").addEventListener("click", () => {
      openFlagModal(`${r.name}, ${r.city} ${r.state}`);
    });
  }

  // ==================== VIEW SWITCHING & SYNC ====================
  function switchView(viewName) {
    state.activeView = viewName;
    ["list", "map", "favorites", "restaurant"].forEach((name) => {
      const el = document.getElementById(`view-${name}`);
      if (el) el.classList.toggle("hidden", name !== viewName);
    });

    // Hide footer in full-screen Map View so split view uses full height cleanly
    document.getElementById("siteFooter").classList.toggle("hidden", viewName === "map");

    document.querySelectorAll("[data-nav]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-nav") === viewName);
    });

    document.getElementById("mobileNav").classList.add("hidden");
    document.getElementById("mobileMenuBtn").setAttribute("aria-expanded", "false");

    if (viewName === "list") {
      renderRestaurants();
    } else if (viewName === "map") {
      renderMapView();
      if (leafletMap) {
        setTimeout(() => {
          leafletMap.invalidateSize();
        }, 60);
      }
    } else if (viewName === "favorites") {
      renderFavoritesView();
    }

    if (viewName !== "map") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function refreshCurrentView() {
    if (state.activeView === "list") renderRestaurants();
    else if (state.activeView === "map") renderMapView();
    else if (state.activeView === "favorites") renderFavoritesView();
    else if (state.activeView === "restaurant") renderRestaurantDetailPage();
  }

  function syncSearchInputs(val) {
    state.searchQuery = val;
    const heroInput = document.getElementById("heroSearchInput");
    const mapInput = document.getElementById("mapSearchInput");
    const clearBtn = document.getElementById("clearHeroSearch");
    if (heroInput.value !== val) heroInput.value = val;
    if (mapInput.value !== val) mapInput.value = val;
    clearBtn.classList.toggle("hidden", !val);
    refreshCurrentView();
  }

  function selectCityPreset(cityKey) {
    const preset = CITY_PRESETS[cityKey];
    if (!preset) return;

    state.activeCityKey = cityKey;
    state.anchor = { ...preset };
    state.mapBounds = null;
    document.getElementById("headerLocationLabel").textContent = preset.label;

    document.querySelectorAll("[data-city-preset]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-city-preset") === cityKey);
    });

    if (preset.isNationwide) {
      state.maxDistance = "all";
      state.sortBy = "entrees";
      document.getElementById("maxDistanceFilter").value = "all";
      document.getElementById("sortSelect").value = "entrees";
      document.getElementById("mapSortSelect").value = "entrees";
    } else {
      state.maxDistance = preset.radius || "15";
      state.sortBy = "distance";
      document.getElementById("maxDistanceFilter").value = state.maxDistance;
      document.getElementById("sortSelect").value = "distance";
      document.getElementById("mapSortSelect").value = "distance";
    }

    panMapTo(preset.lat, preset.lng, preset.zoom || 12);

    refreshCurrentView();
  }

  function toggleSaved(id) {
    if (state.savedIds.has(id)) {
      state.savedIds.delete(id);
    } else {
      state.savedIds.add(id);
    }
    saveJsonStorage(STORAGE_SAVED_KEY, Array.from(state.savedIds));
    updateSavedBadge();
    if (state.activeView === "list") renderRestaurants();
    if (state.activeView === "favorites") renderFavoritesView();
    if (state.activeView === "map" && state.mapPreviewId) renderMapPreviewPanel();
  }

  function resetAllFilters() {
    state.searchQuery = "";
    state.diet = "any";
    state.minEntrees = 1;
    state.cuisines.clear();
    state.prices.clear();
    state.openNowOnly = false;
    state.proteinOnly = false;
    state.noBrothOnly = false;
    state.modifiableOnly = false;
    state.mapBounds = null;

    document.getElementById("heroSearchInput").value = "";
    document.getElementById("mapSearchInput").value = "";
    document.getElementById("clearHeroSearch").classList.add("hidden");
    document.getElementById("minEntreesFilter").value = "1";
    document.getElementById("openNowFilter").checked = false;
    document.getElementById("proteinFilter").checked = false;
    document.getElementById("noBrothFilter").checked = false;
    document.getElementById("modifiableFilter").checked = false;

    document.querySelectorAll("#dietSegmented .seg-btn").forEach((b) => {
      b.classList.toggle("is-active", b.getAttribute("data-diet") === "any");
    });
    document.querySelectorAll("#pricePills .pill-toggle").forEach((b) => b.classList.remove("is-active"));

    selectCityPreset("all-us");
    renderCuisineControls();
    refreshCurrentView();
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
        state.activeCityKey = "custom";
        state.anchor = {
          label: `Near You (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)})`,
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          zoom: 13,
          isNationwide: false
        };
        state.maxDistance = "15";
        state.sortBy = "distance";
        document.getElementById("maxDistanceFilter").value = "15";
        document.getElementById("sortSelect").value = "distance";
        document.getElementById("mapSortSelect").value = "distance";
        labelEl.textContent = state.anchor.label;
        document.querySelectorAll("[data-city-preset]").forEach((b) => b.classList.remove("is-active"));
        document.getElementById("locationModal").classList.add("hidden");

        panMapTo(state.anchor.lat, state.anchor.lng, 13);
        refreshCurrentView();
      },
      () => {
        labelEl.textContent = prevText;
        document.getElementById("locationModal").classList.remove("hidden");
        const err = document.getElementById("zipError");
        err.textContent = "Location permission declined — enter a US city or ZIP code below.";
        err.classList.remove("hidden");
      },
      { timeout: 8000 }
    );
  }

  function openFlagModal(prefillName = "") {
    document.getElementById("flagForm").classList.remove("hidden");
    document.getElementById("flagSuccess").classList.add("hidden");
    document.getElementById("flagRestaurant").value = prefillName;
    document.getElementById("flagDetails").value = "";
    document.getElementById("flagModal").classList.remove("hidden");
  }

  // ==================== EVENT BINDING ====================
  function bindEvents() {
    document.addEventListener("click", (e) => {
      const saveBtn = e.target.closest("[data-toggle-save]");
      if (saveBtn) {
        e.stopPropagation();
        toggleSaved(saveBtn.getAttribute("data-toggle-save"));
        return;
      }

      const navTrigger = e.target.closest("[data-nav]");
      if (navTrigger) {
        e.preventDefault();
        switchView(navTrigger.getAttribute("data-nav"));
        return;
      }

      const detailTrigger = e.target.closest("[data-open-detail]");
      if (detailTrigger) {
        openRestaurantPage(detailTrigger.getAttribute("data-open-detail"));
        return;
      }

      const mapCard = e.target.closest("[data-map-card]");
      if (mapCard) {
        state.mapPreviewTab = "overview";
        openMapPreview(mapCard.getAttribute("data-map-card"));
        return;
      }

      if (e.target && e.target.id === "closeMapPreviewBtn") {
        closeMapPreview();
        return;
      }

      const previewTab = e.target.closest("[data-preview-tab]");
      if (previewTab) {
        state.mapPreviewTab = previewTab.getAttribute("data-preview-tab");
        renderMapPreviewPanel();
        return;
      }

      const detailTab = e.target.closest("[data-detail-tab]");
      if (detailTab && state.selectedId) {
        state.detailFilter = detailTab.getAttribute("data-detail-tab");
        renderRestaurantDetailPage();
        return;
      }

      const cityBtn = e.target.closest("[data-city-preset]");
      if (cityBtn) {
        selectCityPreset(cityBtn.getAttribute("data-city-preset"));
        return;
      }

      const cityModalBtn = e.target.closest("[data-city-modal]");
      if (cityModalBtn) {
        selectCityPreset(cityModalBtn.getAttribute("data-city-modal"));
        document.getElementById("locationModal").classList.add("hidden");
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
        if (key.startsWith("cuisine:")) {
          state.cuisines.delete(key.replace("cuisine:", ""));
          renderCuisineControls();
        }
        if (key.startsWith("price:")) {
          const p = key.replace("price:", "");
          state.prices.delete(p);
          document.querySelectorAll("#pricePills .pill-toggle").forEach((b) => {
            if (b.getAttribute("data-price") === p) b.classList.remove("is-active");
          });
        }
        if (key === "distance") {
          state.maxDistance = "all";
          document.getElementById("maxDistanceFilter").value = "all";
        }
        if (key === "openNow") {
          state.openNowOnly = false;
          document.getElementById("openNowFilter").checked = false;
        }
        if (key === "protein") {
          state.proteinOnly = false;
          document.getElementById("proteinFilter").checked = false;
        }
        if (key === "noBroth") {
          state.noBrothOnly = false;
          document.getElementById("noBrothFilter").checked = false;
        }
        if (key === "modifiable") {
          state.modifiableOnly = false;
          document.getElementById("modifiableFilter").checked = false;
        }
        refreshCurrentView();
      }
    });

    // Keyboard activation for restaurant cards
    document.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        const card = e.target.closest(".restaurant-card[data-open-detail]");
        if (card && !e.target.closest("button")) {
          e.preventDefault();
          openRestaurantPage(card.getAttribute("data-open-detail"));
        }
      }
      if (e.key === "Escape") {
        document.getElementById("locationModal").classList.add("hidden");
        document.getElementById("flagModal").classList.add("hidden");
        document.getElementById("filterRail").classList.remove("is-open");
        if (state.mapPreviewId) closeMapPreview();
      }
    });

    // Mobile menu
    document.getElementById("mobileMenuBtn").addEventListener("click", () => {
      const mobileNav = document.getElementById("mobileNav");
      const expanded = mobileNav.classList.toggle("hidden") === false;
      document.getElementById("mobileMenuBtn").setAttribute("aria-expanded", String(expanded));
    });

    document.getElementById("mobileSuggestBtn").addEventListener("click", () => {
      document.getElementById("mobileNav").classList.add("hidden");
      openFlagModal("");
    });

    document.getElementById("switchToMapQuickBtn").addEventListener("click", () => {
      switchView("map");
    });

    // Search inputs
    document.getElementById("heroSearchInput").addEventListener("input", (e) => {
      syncSearchInputs(e.target.value);
    });
    document.getElementById("mapSearchInput").addEventListener("input", (e) => {
      syncSearchInputs(e.target.value);
    });
    document.getElementById("clearHeroSearch").addEventListener("click", () => {
      syncSearchInputs("");
    });

    // List filters
    document.getElementById("minEntreesFilter").addEventListener("change", (e) => {
      state.minEntrees = Number(e.target.value) || 1;
      refreshCurrentView();
    });

    document.getElementById("dietSegmented").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-diet]");
      if (!btn) return;
      state.diet = btn.getAttribute("data-diet");
      document.querySelectorAll("#dietSegmented .seg-btn").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      refreshCurrentView();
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
      refreshCurrentView();
    });

    document.getElementById("maxDistanceFilter").addEventListener("change", (e) => {
      state.maxDistance = e.target.value;
      if (state.maxDistance !== "all" && state.anchor.isNationwide) {
        // Default to Champaign or prompt if nationwide
        selectCityPreset("champaign");
        document.getElementById("maxDistanceFilter").value = e.target.value;
        state.maxDistance = e.target.value;
      }
      refreshCurrentView();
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
      refreshCurrentView();
    });

    const boolBindings = [
      ["openNowFilter", "openNowOnly"],
      ["proteinFilter", "proteinOnly"],
      ["noBrothFilter", "noBrothOnly"],
      ["modifiableFilter", "modifiableOnly"]
    ];
    boolBindings.forEach(([elId, prop]) => {
      document.getElementById(elId).addEventListener("change", (e) => {
        state[prop] = e.target.checked;
        refreshCurrentView();
      });
    });

    document.getElementById("sortSelect").addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      document.getElementById("mapSortSelect").value =
        ["entrees", "distance", "vegan"].includes(e.target.value) ? e.target.value : "entrees";
      refreshCurrentView();
    });

    document.getElementById("resetFiltersBtn").addEventListener("click", resetAllFilters);

    // Mobile filter drawer
    document.getElementById("openMobileFiltersBtn").addEventListener("click", () => {
      document.getElementById("filterRail").classList.add("is-open");
    });
    document.getElementById("closeMobileFiltersBtn").addEventListener("click", () => {
      document.getElementById("filterRail").classList.remove("is-open");
    });

    // Map top bar controls
    document.getElementById("mapPriceSelect").addEventListener("change", (e) => {
      state.prices.clear();
      if (e.target.value !== "all") state.prices.add(e.target.value);
      document.querySelectorAll("#pricePills .pill-toggle").forEach((b) => {
        b.classList.toggle("is-active", state.prices.has(b.getAttribute("data-price")));
      });
      refreshCurrentView();
    });

    document.getElementById("mapCuisineSelect").addEventListener("change", (e) => {
      state.cuisines.clear();
      if (e.target.value !== "all") state.cuisines.add(e.target.value);
      renderCuisineControls();
      refreshCurrentView();
    });

    document.getElementById("mapEntreesSelect").addEventListener("change", (e) => {
      state.minEntrees = Number(e.target.value) || 1;
      document.getElementById("minEntreesFilter").value = String(state.minEntrees);
      refreshCurrentView();
    });

    document.getElementById("mapOpenNowBtn").addEventListener("click", () => {
      state.openNowOnly = !state.openNowOnly;
      document.getElementById("openNowFilter").checked = state.openNowOnly;
      refreshCurrentView();
    });

    document.getElementById("mapVeganBtn").addEventListener("click", () => {
      state.diet = state.diet === "vegan" ? "any" : "vegan";
      document.querySelectorAll("#dietSegmented .seg-btn").forEach((b) => {
        b.classList.toggle("is-active", b.getAttribute("data-diet") === state.diet);
      });
      refreshCurrentView();
    });

    document.getElementById("mapProteinBtn").addEventListener("click", () => {
      state.proteinOnly = !state.proteinOnly;
      document.getElementById("proteinFilter").checked = state.proteinOnly;
      refreshCurrentView();
    });

    document.getElementById("mapSortSelect").addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      document.getElementById("sortSelect").value = e.target.value;
      refreshCurrentView();
    });

    document.getElementById("mapLocationSelect").addEventListener("change", (e) => {
      const val = e.target.value;
      if (val === "gps") {
        requestUserGeolocation();
      } else if (val === "custom-zip") {
        document.getElementById("zipError").classList.add("hidden");
        document.getElementById("locationModal").classList.remove("hidden");
      } else {
        selectCityPreset(val);
      }
    });

    document.getElementById("searchThisAreaBtn").addEventListener("click", () => {
      const bounds = getCurrentMapBounds();
      if (bounds) {
        state.mapBounds = bounds;
        renderMapView();
      }
    });

    document.getElementById("clearMapBoundsBtn").addEventListener("click", () => {
      state.mapBounds = null;
      renderMapView();
    });

    // Location & Geolocation
    document.getElementById("findNearMeBtn").addEventListener("click", requestUserGeolocation);
    document.getElementById("modalUseGpsBtn").addEventListener("click", requestUserGeolocation);
    document.getElementById("openLocationBtn").addEventListener("click", () => {
      document.getElementById("zipError").classList.add("hidden");
      document.getElementById("locationModal").classList.remove("hidden");
    });
    document.getElementById("closeLocationModal").addEventListener("click", () => {
      document.getElementById("locationModal").classList.add("hidden");
    });

    document.getElementById("zipForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const raw = document.getElementById("zipInput").value.trim();
      const err = document.getElementById("zipError");
      err.classList.add("hidden");

      if (!raw) {
        err.textContent = "Please enter a US city or 5-digit ZIP code.";
        err.classList.remove("hidden");
        return;
      }

      const zipMatch = raw.match(/^\d{5}/);
      if (zipMatch && ZIP_ANCHORS[zipMatch[0]]) {
        const anchor = ZIP_ANCHORS[zipMatch[0]];
        state.activeCityKey = "custom";
        state.anchor = { ...anchor, zoom: 12, isNationwide: false };
        state.maxDistance = "15";
        state.sortBy = "distance";
        document.getElementById("maxDistanceFilter").value = "15";
        document.getElementById("sortSelect").value = "distance";
        document.getElementById("headerLocationLabel").textContent = anchor.label;
        document.getElementById("locationModal").classList.add("hidden");
        panMapTo(anchor.lat, anchor.lng, 12);
        refreshCurrentView();
        return;
      }

      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(raw)}&countrycodes=us&format=json&limit=1`
        );
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          state.activeCityKey = "custom";
          state.anchor = {
            label: raw,
            lat: parseFloat(data[0].lat),
            lng: parseFloat(data[0].lon),
            zoom: 12,
            isNationwide: false
          };
          state.maxDistance = "50";
          state.sortBy = "distance";
          document.getElementById("maxDistanceFilter").value = "50";
          document.getElementById("sortSelect").value = "distance";
          document.getElementById("headerLocationLabel").textContent = raw;
          document.getElementById("locationModal").classList.add("hidden");
          panMapTo(state.anchor.lat, state.anchor.lng, 12);
          refreshCurrentView();
          return;
        }
      } catch {
        // Offline or network blocked
      }

      err.textContent = "Could not find that US location. Try a city button below or ZIP like 61820, 10001, or 60611.";
      err.classList.remove("hidden");
    });

    // Flag Modal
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
      existing.push({ restaurantName, type, details, submittedAt: new Date().toISOString() });
      saveJsonStorage(STORAGE_FLAGS_KEY, existing);

      document.getElementById("flagForm").classList.add("hidden");
      document.getElementById("flagSummaryText").textContent =
        `Recorded report for "${restaurantName}". Thanks for helping keep VegIndex US-wide data accurate.`;
      document.getElementById("flagSuccess").classList.remove("hidden");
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

  async function loadRuntimeConfig() {
    try {
      if (window.location.protocol !== "file:") {
        const res = await fetch("/api/config");
        if (res.ok) {
          const cfg = await res.json();
          if (cfg && typeof cfg.mapsApiKey === "string") {
            state.mapsApiKey = cfg.mapsApiKey.trim();
          }
          state.placesEnabled = Boolean(cfg && cfg.placesEnabled);
        }
      }
    } catch {
      // Static fallback when /api is unavailable
    }
  }

  async function init() {
    bindEvents();
    const [restaurants] = await Promise.all([loadRestaurants(), loadRuntimeConfig()]);
    state.restaurants = restaurants;
    updateSavedBadge();
    renderCuisineControls();
    renderRestaurants();
  }

  init();
})();
