/* =========================================================
   Bán Áo In — cửa hàng áo POD (HTML/CSS/JS thuần, không cần build)
   Chỉnh thông tin shop ở CONFIG, sản phẩm ở PRODUCTS.
   ========================================================= */
const CONFIG = {
  shopName: "Bán Áo In",
  phone: "0900000000",          // Hotline hiển thị ở chân trang
  zalo: "0900000000",           // Số Zalo nhận tin nhắn
  freeshipFrom: 499000,         // Miễn phí ship cho đơn từ mức này
  shipFee: 30000,               // Phí ship khi chưa đủ freeship
  studioPrice: 299000,          // Giá áo tự thiết kế
  // Dán URL Google Apps Script (xem README) để đơn hàng tự về Google Sheets.
  // Để trống: đơn chỉ lưu trên trình duyệt khách + khách nhắn Zalo cho shop.
  orderWebhook: "",
};

/* ---------- Dữ liệu ---------- */
const COLORS = {
  white: { name: "Trắng", hex: "#f7f5f0", dark: false },
  cream: { name: "Kem", hex: "#ebdfc8", dark: false },
  gray: { name: "Xám tiêu", hex: "#a9a8a4", dark: false },
  black: { name: "Đen", hex: "#1f1d1c", dark: true },
  navy: { name: "Xanh than", hex: "#27334b", dark: true },
  olive: { name: "Xanh rêu", hex: "#4a5a3a", dark: true },
  rust: { name: "Cam đất", hex: "#b9502e", dark: true },
};
const SIZES = [
  { s: "S", h: 160, w: 52, dim: "47 × 66" },
  { s: "M", h: 167, w: 60, dim: "50 × 69" },
  { s: "L", h: 173, w: 68, dim: "53 × 72" },
  { s: "XL", h: 180, w: 78, dim: "56 × 74" },
  { s: "XXL", h: 188, w: 90, dim: "59 × 76" },
];
const FONTS = {
  be: { label: "Hiện đại", family: "'Be Vietnam Pro', sans-serif", weight: 800, k: 0.62 },
  play: { label: "Cổ điển", family: "'Playfair Display', serif", weight: 700, k: 0.58 },
  pac: { label: "Viết tay", family: "Pacifico, cursive", weight: 400, k: 0.6 },
  bun: { label: "Đường phố", family: "Bungee, sans-serif", weight: 400, k: 0.78 },
};
const INKS = [
  { name: "Đen", hex: "#1f1d1c" }, { name: "Trắng ngà", hex: "#f5efe4" }, { name: "Cam", hex: "#e4502a" },
  { name: "Vàng", hex: "#f2c14e" }, { name: "Xanh lá", hex: "#2f6b4f" }, { name: "Xanh dương", hex: "#2a4a8c" },
];

/* ---------- Tiện ích ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const vnd = (n) => Math.round(n).toLocaleString("vi-VN") + "đ";
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fit = (str, max, base, k = 0.62) => Math.min(base, max / (Math.max([...str].length, 1) * k));
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem("banaoin." + k)) ?? d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem("banaoin." + k, JSON.stringify(v)); } catch { toast("Bộ nhớ trình duyệt đầy, giỏ hàng có thể không được lưu."); } },
};
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
}
function eta() {
  const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const f = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${days[d.getDay()]} ${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`; };
  return `${f(3)} – ${f(6)}`;
}

/* ---------- Vẽ áo (SVG) ---------- */
const BODY = "M108 16 Q150 42 192 16 L250 36 Q270 44 280 60 L298 112 L254 132 L240 104 L240 302 Q150 312 60 302 L60 104 L46 132 L2 112 L20 60 Q30 44 50 36 Z";
function shirtSVG(colorKey, inner, label = "Áo thun") {
  const c = COLORS[colorKey] || COLORS.white;
  return `<svg class="shirt" viewBox="0 0 300 320" role="img" aria-label="${esc(label)} màu ${c.name}">
  <path d="${BODY}" fill="${c.hex}"/>
  <path d="M108 16 Q150 42 192 16 Q170 7 150 7 Q130 7 108 16Z" fill="${c.hex}"/>
  <path d="M108 16 Q150 42 192 16 Q170 7 150 7 Q130 7 108 16Z" fill="#000" fill-opacity=".22"/>
  <path d="${BODY}" fill="url(#shade)"/>
  <path d="M108 16 Q150 42 192 16" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="5"/>
  <path d="M60 104 Q58 70 50 36 M240 104 Q242 70 250 36" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="1.5"/>
  <path d="M120 300 Q128 250 118 200 M190 302 Q182 260 192 228" fill="none" stroke="#000" stroke-opacity=".05" stroke-width="3"/>
  <g transform="translate(95 70)" font-family="'Be Vietnam Pro', sans-serif" text-anchor="middle">${inner}</g>
</svg>`;
}
const inkFor = (colorKey) => (COLORS[colorKey]?.dark ? "#f5efe4" : "#1f1d1c");
const accentFor = (colorKey) => (colorKey === "rust" ? "#f2c14e" : "#e4502a");
const customLine = (o) => (o.custom ? `<text x="55" y="124" font-size="${fit(o.custom, 104, 12)}" font-weight="700" fill="${o.accent}">${esc(o.custom)}</text>` : "");

const DESIGNS = {
  deadline: (o) => `
    <text x="55" y="26" font-size="13" font-weight="700" fill="${o.accent}">&lt;/&gt;</text>
    <text x="55" y="58" font-size="21" font-weight="800" letter-spacing="-0.5" fill="${o.ink}">DEADLINE</text>
    <text x="55" y="77" font-size="12" font-weight="600" fill="${o.ink}">là bạn,</text>
    <text x="55" y="93" font-size="12" font-weight="600" fill="${o.ink}">không phải thù.</text>${customLine(o)}`,
  sen: (o) => `
    <path d="M33 30 L38 8 L50 24 Z M77 30 L72 8 L60 24 Z" fill="${o.ink}"/>
    <circle cx="55" cy="42" r="24" fill="${o.ink}"/>
    <ellipse cx="46" cy="40" rx="3.5" ry="5" fill="${o.bg}"/><ellipse cx="64" cy="40" rx="3.5" ry="5" fill="${o.bg}"/>
    <path d="M52 50 L58 50 L55 54 Z" fill="${o.accent}"/>
    <text x="55" y="94" font-size="14" font-weight="800" fill="${o.ink}">SEN CỦA BOSS</text>${customLine(o)}`,
  coffee: (o) => `
    <path d="M38 22 q-5 -7 0 -14 M50 22 q-5 -7 0 -14 M62 22 q-5 -7 0 -14" fill="none" stroke="${o.accent}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M30 30 h44 v26 a16 16 0 0 1 -16 16 h-12 a16 16 0 0 1 -16 -16 z" fill="${o.ink}"/>
    <path d="M74 36 h5 a8 8 0 0 1 0 16 h-5" fill="none" stroke="${o.ink}" stroke-width="4"/>
    <text x="55" y="92" font-size="13" font-weight="800" fill="${o.ink}">CÀ PHÊ TRƯỚC</text>
    <text x="55" y="107" font-size="12" font-style="italic" font-weight="600" fill="${o.ink}">nói sau.</text>${customLine(o)}`,
  home: (o) => {
    const city = (o.custom || "HÀ NỘI").toUpperCase();
    return `
    <text x="55" y="30" font-size="10" font-weight="700" letter-spacing="3" fill="${o.accent}">MADE IN</text>
    <text x="55" y="68" font-size="${fit(city, 108, 32, 0.68)}" font-weight="800" letter-spacing="-0.5" fill="${o.ink}">${esc(city)}</text>
    <line x1="12" x2="98" y1="82" y2="82" stroke="${o.ink}" stroke-width="1.5"/>
    <text x="55" y="100" font-size="10" font-weight="700" letter-spacing="2" fill="${o.ink}">★ VIỆT NAM ★</text>`;
  },
  wave: (o) => `
    <circle cx="55" cy="30" r="17" fill="${o.accent}"/>
    ${[56, 68, 80, 92].map((y) => `<path d="M4 ${y} q12.75 -10 25.5 0 t25.5 0 t25.5 0 t25.5 0" fill="none" stroke="${o.ink}" stroke-width="2.6" stroke-linecap="round"/>`).join("")}${customLine(o)}`,
  chill: (o) => `
    <text x="55" y="62" font-family="Pacifico, cursive" font-size="38" fill="${o.ink}">chill</text>
    <text x="55" y="88" font-size="13" font-weight="700" fill="${o.accent}">thôi mà ~</text>${customLine(o)}`,
  family: (o) => `
    <text x="55" y="28" font-size="12" font-weight="700" letter-spacing="4" fill="${o.accent}">TEAM</text>
    <text x="55" y="66" font-size="30" font-weight="800" letter-spacing="-1" fill="${o.ink}">BỐ MẸ</text>
    <path d="M55 102 l-11 -11 a6.5 6.5 0 0 1 11 -7 a6.5 6.5 0 0 1 11 7 z" fill="${o.accent}"/>${customLine(o)}`,
  xinvia: (o) => `
    <path d="M55 6 l4 9 10 1 -7.5 6.5 2.5 9.5 -9 -5 -9 5 2.5 -9.5 -7.5 -6.5 10 -1z" fill="${o.accent}"/>
    <text x="55" y="66" font-size="28" font-weight="800" letter-spacing="-1" fill="${o.ink}">XIN VÍA</text>
    <text x="55" y="88" font-size="13" font-weight="700" fill="${o.ink}">đỗ 100% nhé!</text>${customLine(o)}`,
  studio: (o) => {
    const f = FONTS[o.font] || FONTS.be;
    const l1 = o.line1 || "", l2 = o.line2 || "";
    const img = o.img ? `<image href="${o.img}" x="10" y="0" width="90" height="${l1 || l2 ? 74 : 120}" preserveAspectRatio="xMidYMid meet"/>` : "";
    const y1 = o.img ? 96 : 66, y2 = o.img ? 116 : 92;
    const s1 = fit(l1, 106, o.img ? 20 : 30, f.k);
    return `${img}
      ${l1 ? `<text x="55" y="${y1}" font-family="${f.family}" font-weight="${f.weight}" font-size="${s1}" fill="${o.ink}">${esc(l1)}</text>` : ""}
      ${l2 ? `<text x="55" y="${y2}" font-size="${fit(l2, 104, 12)}" font-weight="600" fill="${o.ink}" fill-opacity=".85">${esc(l2)}</text>` : ""}`;
  },
};

const PRODUCTS = [
  { id: "deadline", name: "Deadline là bạn", cat: "Nghề nghiệp", price: 279000, was: 329000, colors: ["black", "white", "navy", "gray"], badge: "Bán chạy", sold: 860, ph: "VD: Dev Team 2027", desc: "Dành cho dân văn phòng, IT, sinh viên chạy deadline. Thêm tên team để in bên dưới." },
  { id: "home", name: "Quê tôi — tự đổi tên tỉnh", cat: "Quê hương", price: 279000, colors: ["white", "black", "rust", "navy"], badge: "Tự đổi tên", sold: 1020, ph: "VD: ĐÀ NẴNG", replace: true, desc: "Gõ tên tỉnh, thành phố hay quê của bạn — chữ lớn trên áo sẽ đổi theo." },
  { id: "sen", name: "Sen của Boss", cat: "Thú cưng", price: 289000, colors: ["cream", "white", "black", "rust"], badge: "Mới", sold: 412, ph: "VD: Boss Mướp", desc: "Cho những ai làm sen cho một bé mèo. Thêm tên boss nhà bạn." },
  { id: "coffee", name: "Cà phê trước, nói sau", cat: "Câu chữ", price: 259000, colors: ["white", "cream", "olive", "black"], sold: 538, ph: "VD: Sáng nay chưa uống", desc: "Câu cửa miệng của mọi buổi sáng." },
  { id: "family", name: "Team Bố Mẹ", cat: "Gia đình", price: 289000, colors: ["white", "cream", "black", "rust"], badge: "Quà tặng", sold: 299, ph: "VD: Nhà Bống", desc: "Quà tặng bố mẹ, áo gia đình đi chơi. In thêm tên nhà mình." },
  { id: "wave", name: "Sóng & Nắng", cat: "Nghệ thuật", price: 299000, colors: ["cream", "white", "navy", "black"], sold: 377, ph: "VD: Quy Nhơn 2027", desc: "Hình sóng và mặt trời tối giản, hợp đi biển, du lịch." },
  { id: "chill", name: "Chill thôi mà", cat: "Câu chữ", price: 249000, colors: ["gray", "white", "olive", "rust"], sold: 655, ph: "VD: Cuối tuần", desc: "Nhẹ nhàng, dễ phối, mặc hằng ngày." },
  { id: "xinvia", name: "Xin vía đỗ", cat: "Câu chữ", price: 249000, colors: ["white", "black", "rust", "cream"], sold: 466, ph: "VD: 12A1 – 2027", desc: "Áo may mắn mùa thi. In thêm tên lớp để cả lớp cùng mặc." },
];
const CATS = ["Tất cả", ...new Set(PRODUCTS.map((p) => p.cat))];

const REVIEWS = [
  { t: "Áo dày dặn, in sắc nét, giặt 5 lần chưa bong. Mặc đi làm ai cũng hỏi mua ở đâu.", n: "Minh Anh", c: "Hà Nội", p: "Deadline là bạn · Đen · L" },
  { t: "In tên tỉnh Quảng Ngãi cho cả nhà, shop gửi bản thiết kế duyệt trước rất có tâm.", n: "Thu Hà", c: "Quảng Ngãi", p: "Quê tôi · Trắng · M" },
  { t: "Size chuẩn theo bảng, mình 58kg mặc M vừa đẹp. Giao 4 ngày tới Cần Thơ.", n: "Quốc Bảo", c: "Cần Thơ", p: "Chill thôi mà · Xám · M" },
  { t: "Tự thiết kế áo có ảnh con mèo nhà mình, in ra đẹp hơn mong đợi. Sẽ quay lại!", n: "Lan Chi", c: "TP.HCM", p: "Tự thiết kế · Kem · S" },
];

function renderItemSVG(item) {
  const o = { ink: inkFor(item.color), accent: accentFor(item.color), bg: COLORS[item.color].hex, custom: item.custom };
  if (item.pid === "studio") return shirtSVG(item.color, DESIGNS.studio({ ...item.design, ink: item.design.ink }), item.name);
  return shirtSVG(item.color, DESIGNS[item.pid](o), item.name);
}

/* ---------- Thông tin shop ---------- */
function applyConfig() {
  $$("#shop-name, [data-shop-name]").forEach((el) => (el.textContent = CONFIG.shopName));
  $("#ann-free").textContent = vnd(CONFIG.freeshipFrom).replace(".000đ", "k");
  const phone = $("#f-phone");
  phone.href = "tel:" + CONFIG.phone;
  phone.textContent = CONFIG.phone.replace(/(\d{4})(\d{3})(\d+)/, "$1 $2 $3");
  $("#zalo-btn").href = "https://zalo.me/" + CONFIG.zalo;
  $("#done-zalo").href = "https://zalo.me/" + CONFIG.zalo;
  $("#studio-price").textContent = vnd(CONFIG.studioPrice);
}

/* ---------- Danh sách sản phẩm ---------- */
let activeCat = "Tất cả";
function renderChips() {
  $("#chips").innerHTML = CATS.map((c, i) => `<button class="chip" type="button" role="tab" id="chip-${i}" aria-selected="${c === activeCat}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
}
function renderGrid() {
  const list = PRODUCTS.filter((p) => activeCat === "Tất cả" || p.cat === activeCat);
  $("#grid").innerHTML = list.map((p, i) => {
    const color = p.colors[0];
    const design = DESIGNS[p.id]({ ink: inkFor(color), accent: accentFor(color), bg: COLORS[color].hex, custom: "" });
    return `<button class="card" type="button" id="card-${p.id}" data-pid="${p.id}" style="animation-delay:${i * 40}ms">
      <div class="card-tile">${p.badge ? `<span class="badge ${p.badge === "Bán chạy" ? "hot" : ""}">${p.badge}</span>` : ""}${shirtSVG(color, design, p.name)}</div>
      <span class="card-name">${esc(p.name)}</span>
      <span class="card-meta"><span class="card-price">${vnd(p.price)}</span><span class="dots">${p.colors.map((c) => `<i style="background:${COLORS[c].hex}" title="${COLORS[c].name}"></i>`).join("")}</span></span>
      <span class="card-sold">Đã bán ${p.sold.toLocaleString("vi-VN")}</span>
    </button>`;
  }).join("");
}
$("#chips").addEventListener("click", (e) => {
  const b = e.target.closest(".chip");
  if (!b) return;
  activeCat = b.dataset.cat;
  renderChips();
  renderGrid();
});
$("#grid").addEventListener("click", (e) => {
  const c = e.target.closest(".card");
  if (c) openProduct(c.dataset.pid);
});

/* ---------- Chọn size ---------- */
function sizeButtons(container, current, onPick) {
  container.innerHTML = SIZES.map((x) => `<button type="button" aria-pressed="${x.s === current}" data-size="${x.s}">${x.s}</button>`).join("");
  container.onclick = (e) => { const b = e.target.closest("button"); if (b) onPick(b.dataset.size); };
}
function suggestSize(h, w) {
  const ih = SIZES.findIndex((x) => h <= x.h), iw = SIZES.findIndex((x) => w <= x.w);
  const idx = Math.max(ih < 0 ? SIZES.length - 1 : ih, iw < 0 ? SIZES.length - 1 : iw);
  return SIZES[idx].s;
}
let sizeTarget = "pd";
function updateSizeGuide() {
  const s = suggestSize(+$("#sg-h").value || 165, +$("#sg-w").value || 58);
  $("#sg-size").textContent = s;
  $("#sg-rows").innerHTML = SIZES.map((x, i) => {
    const prev = SIZES[i - 1];
    return `<tr class="${x.s === s ? "hit" : ""}"><td>${x.s}</td><td>${prev ? prev.h : 150}–${x.h}</td><td>${prev ? prev.w : 45}–${x.w}kg</td><td>${x.dim}</td></tr>`;
  }).join("");
  return s;
}
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-sizeguide]");
  if (!b) return;
  sizeTarget = b.closest("#product-dialog") ? "pd" : "st";
  const saved = store.get("body", null);
  if (saved) { $("#sg-h").value = saved.h; $("#sg-w").value = saved.w; }
  updateSizeGuide();
  $("#size-dialog").showModal();
});
$("#sg-h").addEventListener("input", updateSizeGuide);
$("#sg-w").addEventListener("input", updateSizeGuide);
$("#sg-apply").addEventListener("click", () => {
  const s = updateSizeGuide();
  store.set("body", { h: +$("#sg-h").value, w: +$("#sg-w").value });
  if (sizeTarget === "pd") { pd.size = s; renderPD(); } else { st.size = s; renderStudio(); }
  $("#size-dialog").close();
  toast(`Đã chọn size ${s}`);
});

/* ---------- Chi tiết sản phẩm ---------- */
const pd = { p: null, color: null, size: null, qty: 1, custom: "" };
function openProduct(pid) {
  const p = PRODUCTS.find((x) => x.id === pid);
  Object.assign(pd, { p, color: p.colors[0], size: store.get("lastSize", null), qty: 1, custom: "" });
  $("#pd-cat").textContent = p.cat;
  $("#pd-name").textContent = p.name;
  $("#pd-price").innerHTML = vnd(p.price) + (p.was ? `<s>${vnd(p.was)}</s>` : "");
  $("#pd-desc").textContent = p.desc;
  $("#pd-custom").value = "";
  $("#pd-custom").placeholder = p.ph;
  $("#pd-custom-wrap .lbl").firstChild.textContent = p.replace ? "Tên tỉnh / thành của bạn " : "Thêm tên / chữ riêng ";
  $("#pd-eta").textContent = "Nhận hàng dự kiến: " + eta();
  renderPD();
  $("#product-dialog").showModal();
}
function renderPD() {
  const { p, color } = pd;
  const o = { ink: inkFor(color), accent: accentFor(color), bg: COLORS[color].hex, custom: pd.custom };
  $("#pd-stage").innerHTML = shirtSVG(color, DESIGNS[p.id](o), p.name);
  $("#pd-color-name").textContent = COLORS[color].name;
  $("#pd-colors").innerHTML = p.colors.map((c) => `<button type="button" class="swatch" style="background:${COLORS[c].hex}" aria-label="${COLORS[c].name}" aria-pressed="${c === color}" data-color="${c}"></button>`).join("");
  sizeButtons($("#pd-sizes"), pd.size, (s) => { pd.size = s; renderPD(); });
  $("#pd-qty").textContent = pd.qty;
}
$("#pd-colors").addEventListener("click", (e) => { const b = e.target.closest(".swatch"); if (b) { pd.color = b.dataset.color; renderPD(); } });
$("#pd-custom").addEventListener("input", (e) => { pd.custom = e.target.value.trim(); renderPD(); });
$("#pd-minus").addEventListener("click", () => { pd.qty = Math.max(1, pd.qty - 1); renderPD(); });
$("#pd-plus").addEventListener("click", () => { pd.qty = Math.min(50, pd.qty + 1); renderPD(); });
function addFromPD() {
  if (!pd.size) {
    toast("Bạn chọn size giúp mình nhé");
    $("#pd-sizes").animate([{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }], { duration: 300 });
    return false;
  }
  store.set("lastSize", pd.size);
  addToCart({ pid: pd.p.id, name: pd.p.name, price: pd.p.price, color: pd.color, size: pd.size, qty: pd.qty, custom: pd.custom });
  return true;
}
$("#pd-add").addEventListener("click", () => { if (addFromPD()) { $("#product-dialog").close(); toast("Đã thêm vào giỏ"); } });
$("#pd-buy").addEventListener("click", () => { if (addFromPD()) { $("#product-dialog").close(); openCart(true); } });

/* ---------- Tự thiết kế ---------- */
const st = { line1: "Nhà Mình", line2: "Đà Lạt 2027", font: "be", ink: "#1f1d1c", color: "cream", img: null, size: store.get("lastSize", null) };
function renderStudio() {
  $("#studio-stage").innerHTML = shirtSVG(st.color, DESIGNS.studio(st), "Áo tự thiết kế");
  $("#st-fonts").innerHTML = Object.entries(FONTS).map(([k, f]) => `<button type="button" aria-pressed="${k === st.font}" data-font="${k}" style="font-family:${f.family};font-weight:${f.weight}">${f.label}</button>`).join("");
  $("#st-inks").innerHTML = INKS.map((x) => `<button type="button" class="swatch" style="background:${x.hex}" aria-label="Chữ ${x.name}" aria-pressed="${x.hex === st.ink}" data-ink="${x.hex}"></button>`).join("");
  $("#st-colors").innerHTML = Object.entries(COLORS).map(([k, c]) => `<button type="button" class="swatch" style="background:${c.hex}" aria-label="Áo ${c.name}" aria-pressed="${k === st.color}" data-color="${k}"></button>`).join("");
  sizeButtons($("#st-sizes"), st.size, (s) => { st.size = s; renderStudio(); });
  $("#st-clear-img").hidden = !st.img;
}
$("#st-line1").addEventListener("input", (e) => { st.line1 = e.target.value; renderStudio(); });
$("#st-line2").addEventListener("input", (e) => { st.line2 = e.target.value; renderStudio(); });
$("#st-fonts").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { st.font = b.dataset.font; renderStudio(); } });
$("#st-inks").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { st.ink = b.dataset.ink; renderStudio(); } });
$("#st-colors").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  st.color = b.dataset.color;
  // Tự đổi màu chữ khi chữ trùng tông với áo
  const dark = COLORS[st.color].dark;
  if (dark && st.ink === "#1f1d1c") st.ink = "#f5efe4";
  if (!dark && st.ink === "#f5efe4") st.ink = "#1f1d1c";
  renderStudio();
});
$("#st-upload").addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) return toast("Vui lòng chọn file ảnh");
  const img = new Image();
  img.onload = () => {
    const max = 700, scale = Math.min(1, max / Math.max(img.width, img.height));
    const cv = document.createElement("canvas");
    cv.width = Math.round(img.width * scale);
    cv.height = Math.round(img.height * scale);
    cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
    st.img = file.type === "image/png" ? cv.toDataURL("image/png") : cv.toDataURL("image/jpeg", 0.85);
    $("#st-upload-name").textContent = file.name;
    URL.revokeObjectURL(img.src);
    renderStudio();
  };
  img.src = URL.createObjectURL(file);
});
$("#st-clear-img").addEventListener("click", () => { st.img = null; $("#st-upload").value = ""; $("#st-upload-name").textContent = "Chưa chọn ảnh"; renderStudio(); });
$("#st-add").addEventListener("click", () => {
  if (!st.line1.trim() && !st.line2.trim() && !st.img) return toast("Thêm chữ hoặc ảnh cho áo nhé");
  if (!st.size) {
    toast("Bạn chọn size giúp mình nhé");
    $("#st-sizes").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  store.set("lastSize", st.size);
  const label = [st.line1, st.line2].filter(Boolean).join(" · ") || "Ảnh riêng";
  addToCart({ pid: "studio", name: "Áo tự thiết kế", price: CONFIG.studioPrice, color: st.color, size: st.size, qty: 1, custom: label, design: { line1: st.line1, line2: st.line2, font: st.font, ink: st.ink, img: st.img } }, true);
  toast("Đã thêm áo tự thiết kế vào giỏ");
});

/* ---------- Giỏ hàng ---------- */
let cart = store.get("cart", []);
const subtotal = () => cart.reduce((s, i) => s + i.price * i.qty, 0);
const shipping = () => (cart.length === 0 || subtotal() >= CONFIG.freeshipFrom ? 0 : CONFIG.shipFee);
function addToCart(item, unique = false) {
  const key = unique ? "st-" + Date.now() : [item.pid, item.color, item.size, item.custom].join("|");
  const found = cart.find((i) => i.key === key);
  if (found) found.qty += item.qty; else cart.push({ ...item, key });
  saveCart();
  const cc = $("#cart-count");
  cc.classList.remove("bump"); void cc.offsetWidth; cc.classList.add("bump");
}
function saveCart() { store.set("cart", cart); renderCart(); }
function renderCart() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  $("#cart-count").textContent = count;
  const sub = subtotal(), ship = shipping();
  $("#cart-list").innerHTML = cart.map((i) => `
    <li class="ci" data-key="${esc(i.key)}">
      <div class="ci-img">${renderItemSVG(i)}</div>
      <div><p class="ci-name">${esc(i.name)}</p><p class="ci-opt">${COLORS[i.color].name} · Size ${i.size}</p>${i.custom ? `<p class="ci-opt">“${esc(i.custom)}”</p>` : ""}${i.design?.img ? `<p class="ci-opt">+ Ảnh riêng</p>` : ""}</div>
      <div class="ci-right"><b>${vnd(i.price * i.qty)}</b>
        <div class="qty"><button type="button" data-act="dec" aria-label="Giảm">−</button><span>${i.qty}</span><button type="button" data-act="inc" aria-label="Tăng">+</button></div>
        <button type="button" class="link-btn ci-del" data-act="del">Xóa</button></div>
    </li>`).join("");
  $("#cart-empty").hidden = cart.length > 0;
  $("#freeship").hidden = cart.length === 0;
  const left = CONFIG.freeshipFrom - sub;
  $("#freeship").classList.toggle("ok", left <= 0);
  $("#freeship-text").innerHTML = left > 0 ? `Mua thêm <b>${vnd(left)}</b> để được <b>miễn phí ship</b>` : "Đơn của bạn được <b>miễn phí ship</b>";
  $("#freeship-fill").style.width = Math.min(100, (sub / CONFIG.freeshipFrom) * 100) + "%";
  $("#t-sub").textContent = vnd(sub);
  $("#t-ship").textContent = ship ? vnd(ship) : "Miễn phí";
  $("#t-total").textContent = vnd(sub + ship);
  $("#cart-next").disabled = cart.length === 0;
  $("#cart-next").textContent = $("#checkout-form").hidden ? "Đặt hàng" : `Xác nhận đặt hàng · ${vnd(sub + ship)}`;
}
$("#cart-list").addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const item = cart.find((i) => i.key === b.closest(".ci").dataset.key);
  if (b.dataset.act === "inc") item.qty = Math.min(50, item.qty + 1);
  if (b.dataset.act === "dec") item.qty -= 1;
  if (b.dataset.act === "del" || item.qty <= 0) cart = cart.filter((i) => i !== item);
  saveCart();
});

function showView(view) {
  $("#cart-view").hidden = view !== "cart";
  $("#checkout-form").hidden = view !== "checkout";
  $("#done-view").hidden = view !== "done";
  $("#cart-foot").hidden = view === "done";
  $("#cart-title").textContent = { cart: "Giỏ hàng", checkout: "Thông tin nhận hàng", done: "Hoàn tất" }[view];
  renderCart();
}
function openCart(checkout = false) {
  showView(checkout && cart.length ? "checkout" : "cart");
  if (checkout) fillSavedCustomer();
  const d = $("#cart-dialog");
  if (!d.open) d.showModal();
}
$("#open-cart").addEventListener("click", () => openCart());
$("#back-to-cart").addEventListener("click", () => showView("cart"));
$("#cart-next").addEventListener("click", () => {
  if ($("#checkout-form").hidden) { showView("checkout"); fillSavedCustomer(); $("#co-name").focus(); }
  else submitOrder();
});

/* ---------- Đặt hàng ---------- */
function fillSavedCustomer() {
  const c = store.get("customer", null);
  if (!c) return;
  ["name", "phone", "address"].forEach((k) => { const el = $("#co-" + k); if (!el.value) el.value = c[k] || ""; });
}
function validate() {
  const name = $("#co-name"), phone = $("#co-phone"), addr = $("#co-address");
  [name, phone, addr].forEach((el) => el.classList.remove("invalid"));
  const tel = phone.value.replace(/[\s.\-]/g, "");
  if (name.value.trim().length < 2) return [name, "Vui lòng nhập họ tên người nhận"];
  if (!/^(0|\+?84)(3|5|7|8|9)\d{8}$/.test(tel)) return [phone, "Số điện thoại chưa đúng (VD: 0912 345 678)"];
  if (addr.value.trim().length < 10) return [addr, "Vui lòng nhập địa chỉ đầy đủ (số nhà, phường, quận, tỉnh)"];
  return null;
}
async function submitOrder() {
  const err = validate();
  if (err) {
    err[0].classList.add("invalid");
    err[0].focus();
    $("#co-error").textContent = err[1];
    return;
  }
  $("#co-error").textContent = "";
  const btn = $("#cart-next");
  btn.disabled = true;
  btn.textContent = "Đang gửi đơn…";

  const code = "BA" + Date.now().toString().slice(-6);
  const customer = { name: $("#co-name").value.trim(), phone: $("#co-phone").value.trim(), address: $("#co-address").value.trim() };
  const order = {
    code, createdAt: new Date().toISOString(), ...customer,
    note: $("#co-note").value.trim(),
    payment: $("input[name=pay]:checked").value,
    items: cart.map((i) => ({ name: i.name, color: COLORS[i.color].name, size: i.size, qty: i.qty, price: i.price, custom: i.custom || "", font: i.design ? FONTS[i.design.font].label : "", image: i.design?.img || "" })),
    subtotal: subtotal(), shipping: shipping(), total: subtotal() + shipping(),
  };

  if (CONFIG.orderWebhook) {
    try {
      await fetch(CONFIG.orderWebhook, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(order) });
    } catch {
      btn.disabled = false;
      renderCart();
      $("#co-error").textContent = "Mạng chập chờn, chưa gửi được đơn. Thử lại hoặc nhắn Zalo cho shop nhé.";
      return;
    }
  }

  store.set("customer", customer);
  const orders = store.get("orders", []);
  orders.push({ ...order, items: order.items.map((i) => ({ ...i, image: i.image ? "(có ảnh)" : "" })) });
  store.set("orders", orders.slice(-20));
  lastOrderText = orderText(order);

  cart = [];
  saveCart();
  $("#checkout-form").reset();
  $("#done-code").textContent = code;
  $("#done-eta").textContent = eta();
  showView("done");
}
let lastOrderText = "";
function orderText(o) {
  return [`Đơn ${o.code} — ${o.name} — ${o.phone}`, o.address,
    ...o.items.map((i) => `• ${i.name} (${i.color}, size ${i.size}) x${i.qty}${i.custom ? ` — "${i.custom}"` : ""}`),
    `Tổng: ${vnd(o.total)} — ${o.payment}`].join("\n");
}
$("#done-zalo").addEventListener("click", () => {
  if (lastOrderText && navigator.clipboard) navigator.clipboard.writeText(lastOrderText).then(() => toast("Đã copy nội dung đơn — dán vào Zalo nhé")).catch(() => {});
});

/* ---------- Đóng hộp thoại ---------- */
document.addEventListener("click", (e) => {
  const c = e.target.closest("[data-close]");
  if (c) c.closest("dialog")?.close();
});
$$("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));

/* ---------- Đánh giá ---------- */
$("#reviews").innerHTML = REVIEWS.map((r) => `
  <article class="review"><span class="stars" aria-label="5 sao">★★★★★</span><p>${esc(r.t)}</p><p class="muted" style="font-size:13px">${esc(r.p)}</p>
  <footer><span><b>${esc(r.n)}</b> · ${esc(r.c)}</span><span class="verified">✓ Đã mua</span></footer></article>`).join("");

/* ---------- Khởi động ---------- */
applyConfig();
renderChips();
renderGrid();
renderStudio();
renderCart();
