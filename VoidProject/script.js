const trendingSites = []; // Changed from let to const
const DDG_API = "https://api.duckduckgo.com/?format=json&no_redirect=1&q=";

// Load local sites.json
async function loadSites() {
  try {
    const res = await fetch("sites.json");
    if (!res.ok) throw new Error(`Failed to load sites.json: ${res.status}`);
    const data = await res.json();
    trendingSites.push(...(Array.isArray(data) ? data : data.websites || [])); // Avoid reassignment
    populateTrending();
    setupSearch();
  } catch (error) {
    console.error("Error loading sites:", error);
  }
}

// Populate trending sites on homepage
function populateTrending() {
  const grid = document.getElementById("trendingGrid");
  if (!grid) {
    console.warn("Trending grid not found in the DOM.");
    return;
  }

  const fragment = document.createDocumentFragment(); // Use DocumentFragment for better performance
  trendingSites.slice(0, 8).forEach(site => {
    const col = document.createElement("div");
    col.className = "col";
    col.innerHTML = `
      <div class="card h-100 shadow-sm d-flex flex-column">
        <div class="card-body text-center d-flex flex-column">
          <h6 class="card-title">${site.name}</h6>
          <p class="card-text small text-muted">${site.description}</p>
          <a href="${site.url}" target="_blank" class="btn btn-sm btn-outline-primary mt-auto">Visit</a>
        </div>
      </div>`;
    fragment.appendChild(col);
  });
  grid.appendChild(fragment);
}

// Setup search box & suggestions
function setupSearch() {
  const searchBox = document.getElementById("searchBox");
  const suggestions = document.getElementById("suggestions");
  const form = document.getElementById("searchForm");

  if (!searchBox || !suggestions || !form) {
    console.warn("Search box, suggestions, or form not found in the DOM.");
    return;
  }

  searchBox.addEventListener("input", () => {
    suggestions.innerHTML = "";
    const term = searchBox.value.trim().toLowerCase();
    if (!term) return;
    trendingSites.filter(s => 
      s.name.toLowerCase().includes(term) || s.description.toLowerCase().includes(term)
    ).slice(0, 5).forEach(s => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "list-group-item list-group-item-action";
      btn.textContent = s.name;
      btn.onclick = () => { 
        searchBox.value = s.name; 
        suggestions.innerHTML = ""; 
        window.location.href = `search.html?q=${encodeURIComponent(s.name)}`; 
      };
      btn.setAttribute("tabindex", "0"); // Add accessibility
      btn.addEventListener("keydown", e => {
        if (e.key === "Enter") btn.click();
      });
      suggestions.appendChild(btn);
    });
  });

  form.addEventListener("submit", e => {
    e.preventDefault();
    const q = searchBox.value.trim();
    if (q) window.location.href = `search.html?q=${encodeURIComponent(q)}`;
  });

  // If results page
  if (document.getElementById("resultsContainer")) {
    initResultsPage();
  }
}

// Render results (local + DuckDuckGo)
async function initResultsPage() {
  const searchBox = document.getElementById("searchBox");
  const results = document.getElementById("resultsContainer");

  if (!searchBox || !results) {
    console.warn("Search box or results container not found in the DOM.");
    return;
  }

  const params = new URLSearchParams(window.location.search);
  const query = (params.get("q") || "").trim();
  searchBox.value = query;

  // Local search first
  let matches = trendingSites.filter(s =>
    s.name.toLowerCase().includes(query.toLowerCase()) ||
    s.description.toLowerCase().includes(query.toLowerCase())
  );

  results.innerHTML = "";
  if (matches.length) {
    const fragment = document.createDocumentFragment(); // Use DocumentFragment for better performance
    matches.forEach(s => {
      const col = document.createElement("div");
      col.className = "col";
      col.innerHTML = `
        <div class="card h-100 shadow-sm d-flex flex-column">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title"><a href="${s.url}" target="_blank" class="text-decoration-none">${s.name}</a></h5>
            <p class="card-text">${s.description}</p>
            <a href="${s.url}" target="_blank" class="text-success small mt-auto">${s.url}</a>
          </div>
        </div>`;
      fragment.appendChild(col);
    });
    results.appendChild(fragment);
  }

  // DuckDuckGo fallback
  try {
    const ddgRes = await fetch(DDG_API + encodeURIComponent(query));
    const ddgData = await ddgRes.json();
    if (Array.isArray(ddgData.RelatedTopics)) {
      ddgData.RelatedTopics.forEach(topic => {
        if (topic.FirstURL && topic.Text) {
          const col = document.createElement("div");
          col.className = "col";
          col.innerHTML = `
            <div class="card h-100 shadow-sm d-flex flex-column border-warning">
              <div class="card-body d-flex flex-column">
                <h5 class="card-title"><a href="${topic.FirstURL}" target="_blank" class="text-decoration-none">${topic.Text}</a></h5>
                <p class="card-text text-muted">DuckDuckGo result</p>
                <a href="${topic.FirstURL}" target="_blank" class="text-success small mt-auto">${topic.FirstURL}</a>
              </div>
            </div>`;
          results.appendChild(col);
        }
      });
    }
  } catch (error) {
    console.error("Error fetching DuckDuckGo results:", error);
  }
}

// Entry point
loadSites();