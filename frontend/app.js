const API = "http://localhost:5001";

// ── Auth helpers ──────────────────────────────────────────────
function getToken()    { return localStorage.getItem("token"); }
function getUserRole() { return localStorage.getItem("userRole"); }
function getUserID()   { return localStorage.getItem("userID"); }
function getUserName() { return localStorage.getItem("userName"); }

function saveAuth(data) {
    localStorage.setItem("token",    data.token);
    localStorage.setItem("userRole", data.user.userRole);
    localStorage.setItem("userID",   data.user.userID);
    localStorage.setItem("userName", data.user.userName);
}

function clearAuth() {
    ["token","userRole","userID","userName"].forEach(k => localStorage.removeItem(k));
}

function requireAuth() {
    if (!getToken()) { window.location.href = "login.html"; }
}

function logout() {
    clearAuth();
    window.location.href = "login.html";
}

// ── API fetch wrapper ─────────────────────────────────────────
async function apiFetch(path, options = {}) {
    const res = await fetch(API + path, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + getToken(),
            ...(options.headers || {})
        }
    });

    if (res.status === 401 || res.status === 403) {
        clearAuth();
        window.location.href = "login.html";
        return;
    }

    return res;
}

// ── Nav builder ───────────────────────────────────────────────
function buildNav(activePage) {
    const isAdmin = getUserRole() === "admin";
    const pages = [
        { label: "Products",     href: "index.html" },
        { label: "Transactions", href: "transactions.html" },
        { label: "Suppliers",    href: "suppliers.html" },
        ...(isAdmin ? [{ label: "Users", href: "users.html" }] : [])
    ];

    const links = pages.map(p =>
        `<a href="${p.href}" class="${p.label === activePage ? 'active' : ''}">${p.label}</a>`
    ).join("");

    return `
        <nav>
            <a class="nav-brand" href="index.html">Inventory System</a>
            <div class="nav-links">${links}</div>
            <button class="nav-logout" onclick="logout()">Logout ↪</button>
        </nav>
    `;
}

// ── Toast / Alert helpers ─────────────────────────────────────
function showAlert(id, msg, type = "error") {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.className = `alert alert-${type} show`;
    setTimeout(() => el.classList.remove("show"), 4000);
}
