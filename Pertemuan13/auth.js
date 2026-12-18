const API = "https://dummyjson.com";
const KUNCI = "token-blog";

function simpanToken(token, ingatSaya = false) {
  hapusToken();
  if (ingatSaya) {
    localStorage.setItem(KUNCI, token);
  } else {
    sessionStorage.setItem(KUNCI, token);
  }
}

function ambilToken() {
  return sessionStorage.getItem(KUNCI) || localStorage.getItem(KUNCI);
}

function hapusToken() {
  sessionStorage.removeItem(KUNCI);
  localStorage.removeItem(KUNCI);
}

function sudahLogin() {
  return ambilToken() !== null;
}

async function login(username, password, ingatSaya = false) {
  const res = await fetch(`${API}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Login gagal");
  simpanToken(data.accessToken, ingatSaya);
  return data;
}

function wajibLogin() {
  if (!sudahLogin()) location.replace("login.html");
}

async function fetchAman(url, opsi = {}) {
  const res = await fetch(url, {
    ...opsi,
    headers: { ...opsi.headers, Authorization: `Bearer ${ambilToken()}` },
  });
  if (res.status === 401 || res.status === 403) {
    hapusToken();
    location.replace("login.html?sesi=habis");
    throw new Error("Sesi berakhir");
  }
  return res;
}

function logout() {
  hapusToken();
  location.href = "login.html";
}

// Fungsi utilitas untuk membaca payload JWT (untuk DevTools & hitung mundur klaim exp)
function bacaToken(token = ambilToken()) {
  if (!token || typeof token !== "string") return null;
  const bagian = token.split(".");
  if (bagian.length !== 3) return null;
  try {
    const base64 = bagian[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const jsonStr = decodeURIComponent(
      atob(padded)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    return JSON.parse(jsonStr);
  } catch (err) {
    return null;
  }
}
