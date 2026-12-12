const KEY = "scoringEngineUser";

export function getUser() {
  try { return localStorage.getItem(KEY); } catch { return null; }
}

export function setUser(name) {
  try { localStorage.setItem(KEY, name); } catch {}
}

export function clearUser() {
  try { localStorage.removeItem(KEY); } catch {}
}

export function requireLogin() {
  const u = getUser();
  if (!u) { window.location.href = "/login.html"; return null; }
  return u;
}

export function renderTopbar({ brand, back = "/" } = {}) {
  const user = getUser();
  const bar = document.createElement("div");
  bar.className = "topbar";
  bar.innerHTML = `
    ${back ? `<a href="${back}" class="back">Back</a>` : ""}
    <div class="brand">${brand}</div>
    <span class="user">${user ? user : ""}</span>
    <button class="logout" id="logoutBtn">Logout</button>
  `;
  document.body.prepend(bar);
  bar.querySelector("#logoutBtn").addEventListener("click", () => {
    clearUser();
    window.location.href = "/login.html";
  });
}
