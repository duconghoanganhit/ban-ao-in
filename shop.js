/* =========================================================
   Bán Áo In — cửa hàng áo POD 0 đồng (HTML/CSS/JS thuần)
   Chỉ cần sửa CONFIG (số Zalo, ngân hàng VietQR, giá) khi chạy thật.
   ========================================================= */
const CONFIG = {
  shopName: "Bán Áo In",
  phone: "0900000000",          // Hotline hiển thị ở chân trang
  zalo: "0900000000",           // Số Zalo nhận đơn & gửi ảnh duyệt
  location: "TP. Thủ Đức, TP.HCM",
  shipFee: 25000,               // Phí ship cho đơn 1 áo
  freeshipFromQty: 2,           // Từ 2 áo trở lên được freeship
  studioPrice: 249000,          // Giá áo tự thiết kế (chữ + ảnh)
  depositRate: 0.5,             // Tỉ lệ cọc trước khi xưởng bấm máy in
  prepayDiscount: 15000,        // Giảm thêm khi khách CK 100%
  // Điền mã ngân hàng VietQR (VD: "MB", "VCB", "TCB", "ACB", "BIDV", "VPB")
  // để tự hiện mã QR nhận cọc sau khi khách đặt hàng.
  bank: { id: "", account: "", name: "" },
  // Tùy chọn: dán URL Google Apps Script (Web App) để đơn tự ghi về Google Sheets.
  // Để trống: đơn lưu trên trình duyệt + khách nhấn Zalo gửi mã đơn kèm copy sẵn.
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
  set: (k, v) => { try { localStorage.setItem("banaoin." + k, JSON.stringify(v)); } catch { toast("Bộ nhớ trình duyệt đầy, dữ liệu tạm có thể không được lưu."); } },
};
let toastTimer;
function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}
function eta() {
  const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const f = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${days[d.getDay()]} ${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`; };
  return `${f(2)} – ${f(4)}`;
}
function copyText(text, okMsg) {
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text).then(() => toast(okMsg)).catch(() => fallbackCopy(text, okMsg));
  } else {
    fallbackCopy(text, okMsg);
  }
}
function fallbackCopy(text, okMsg) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand("copy");
    toast(okMsg);
  } catch {
    toast("Chưa copy tự động được — bạn giữ chọn để copy nhé.");
  }
  ta.remove();
}

/* ---------- Vẽ áo (SVG tự chứa <defs> để xuất PNG chuẩn) ---------- */
const BODY = "M108 16 Q150 42 192 16 L250 36 Q270 44 280 60 L298 112 L254 132 L240 104 L240 302 Q150 312 60 302 L60 104 L46 132 L2 112 L20 60 Q30 44 50 36 Z";
let svgSeq = 0;
function shirtSVG(colorKey, inner, label = "Áo thun") {
  const c = COLORS[colorKey] || COLORS.white;
  const gid = "shade-" + (++svgSeq);
  return `<svg class="shirt" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 320" role="img" aria-label="${esc(label)} màu ${c.name}">
  <defs><linearGradient id="${gid}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".12"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".65" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#000" stop-opacity=".14"/></linearGradient></defs>
  <path d="${BODY}" fill="${c.hex}"/>
  <path d="M108 16 Q150 42 192 16 Q170 7 150 7 Q130 7 108 16Z" fill="${c.hex}"/>
  <path d="M108 16 Q150 42 192 16 Q170 7 150 7 Q130 7 108 16Z" fill="#000" fill-opacity=".22"/>
  <path d="${BODY}" fill="url(#${gid})"/>
  <path d="M108 16 Q150 42 192 16" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="5"/>
  <path d="M60 104 Q58 70 50 36 M240 104 Q242 70 250 36" fill="none" stroke="#000" stroke-opacity=".1" stroke-width="1.5"/>
  <path d="M120 300 Q128 250 118 200 M190 302 Q182 260 192 228" fill="none" stroke="#000" stroke-opacity=".05" stroke-width="3"/>
  <g transform="translate(95 70)" font-family="'Be Vietnam Pro', system-ui, sans-serif" text-anchor="middle">${inner}</g>
</svg>`;
}
const inkFor = (colorKey) => (COLORS[colorKey]?.dark ? "#f5efe4" : "#1f1d1c");
const accentFor = (colorKey) => (colorKey === "rust" ? "#f2c14e" : "#e4502a");
const customLine = (o) => (o.custom ? `<text x="55" y="124" font-size="${fit(o.custom, 104, 12)}" font-weight="700" fill="${o.accent}">${esc(o.custom)}</text>` : "");

const DESIGNS = {
  party: (o) => `
    <path d="M35 28 L41 12 L55 24 L69 12 L75 28 Z" fill="${o.accent}"/>
    <circle cx="41" cy="10" r="2.6" fill="${o.accent}"/><circle cx="55" cy="18" r="2.8" fill="${o.accent}"/><circle cx="69" cy="10" r="2.6" fill="${o.accent}"/>
    <rect x="33" y="30" width="44" height="5" rx="2.5" fill="${o.accent}"/>
    <text x="55" y="60" font-size="18" font-weight="800" letter-spacing="-0.4" fill="${o.ink}">NHÂN VẬT</text>
    <text x="55" y="84" font-size="24" font-weight="800" letter-spacing="-0.6" fill="${o.ink}">CHÍNH</text>
    <line x1="22" x2="88" y1="96" y2="96" stroke="${o.accent}" stroke-width="2" stroke-linecap="round"/>
    <text x="55" y="114" font-size="${fit(o.custom || 'PARTY TEAM', 102, 11.5)}" font-weight="700" fill="${o.accent}">${esc(o.custom || 'PARTY TEAM')}</text>`,
  sport: (o) => `
    <path d="M18 34 L34 34 L42 18 L52 46 L60 28 L67 34 L92 34" fill="none" stroke="${o.accent}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="55" y="68" font-size="20" font-weight="800" letter-spacing="0.4" fill="${o.ink}">PLAY HARD</text>
    <text x="55" y="86" font-size="10.5" font-weight="700" letter-spacing="2.4" fill="${o.ink}" fill-opacity=".8">RUN · PICKLE · CLUB</text>
    <line x1="16" x2="94" y1="96" y2="96" stroke="${o.ink}" stroke-width="1.5" stroke-opacity=".4"/>${customLine(o)}`,
  sen: (o) => `
    <path d="M33 30 L38 8 L50 24 Z M77 30 L72 8 L60 24 Z" fill="${o.ink}"/>
    <circle cx="55" cy="42" r="24" fill="${o.ink}"/>
    <ellipse cx="46" cy="40" rx="3.5" ry="5" fill="${o.bg}"/><ellipse cx="64" cy="40" rx="3.5" ry="5" fill="${o.bg}"/>
    <path d="M52 50 L58 50 L55 54 Z" fill="${o.accent}"/>
    <text x="55" y="94" font-size="14" font-weight="800" fill="${o.ink}">SEN CỦA BOSS</text>${customLine(o)}`,
  deadline: (o) => `
    <text x="55" y="26" font-size="13" font-weight="700" fill="${o.accent}">&lt;/&gt;</text>
    <text x="55" y="58" font-size="21" font-weight="800" letter-spacing="-0.5" fill="${o.ink}">DEADLINE</text>
    <text x="55" y="77" font-size="12" font-weight="600" fill="${o.ink}">là bạn,</text>
    <text x="55" y="93" font-size="12" font-weight="600" fill="${o.ink}">không phải thù.</text>${customLine(o)}`,
  home: (o) => {
    const city = (o.custom || "SÀI GÒN").toUpperCase();
    return `
    <text x="55" y="30" font-size="10" font-weight="700" letter-spacing="3" fill="${o.accent}">MADE IN</text>
    <text x="55" y="68" font-size="${fit(city, 108, 32, 0.68)}" font-weight="800" letter-spacing="-0.5" fill="${o.ink}">${esc(city)}</text>
    <line x1="12" x2="98" y1="82" y2="82" stroke="${o.ink}" stroke-width="1.5"/>
    <text x="55" y="100" font-size="10" font-weight="700" letter-spacing="2" fill="${o.ink}">★ VIỆT NAM ★</text>`;
  },
  family: (o) => `
    <text x="55" y="28" font-size="12" font-weight="700" letter-spacing="4" fill="${o.accent}">TEAM</text>
    <text x="55" y="66" font-size="27" font-weight="800" letter-spacing="-1" fill="${o.ink}">GIA ĐÌNH</text>
    <path d="M55 102 l-11 -11 a6.5 6.5 0 0 1 11 -7 a6.5 6.5 0 0 1 11 7 z" fill="${o.accent}"/>${customLine(o)}`,
  xinvia: (o) => `
    <path d="M55 6 l4 9 10 1 -7.5 6.5 2.5 9.5 -9 -5 -9 5 2.5 -9.5 -7.5 -6.5 10 -1z" fill="${o.accent}"/>
    <text x="55" y="66" font-size="28" font-weight="800" letter-spacing="-1" fill="${o.ink}">XIN VÍA</text>
    <text x="55" y="88" font-size="13" font-weight="700" fill="${o.ink}">đỗ 100% nhé!</text>${customLine(o)}`,
  coffee: (o) => `
    <path d="M38 22 q-5 -7 0 -14 M50 22 q-5 -7 0 -14 M62 22 q-5 -7 0 -14" fill="none" stroke="${o.accent}" stroke-width="2.5" stroke-linecap="round"/>
    <path d="M30 30 h44 v26 a16 16 0 0 1 -16 16 h-12 a16 16 0 0 1 -16 -16 z" fill="${o.ink}"/>
    <path d="M74 36 h5 a8 8 0 0 1 0 16 h-5" fill="none" stroke="${o.ink}" stroke-width="4"/>
    <text x="55" y="92" font-size="13" font-weight="800" fill="${o.ink}">CÀ PHÊ TRƯỚC</text>
    <text x="55" y="107" font-size="12" font-style="italic" font-weight="600" fill="${o.ink}">nói sau.</text>${customLine(o)}`,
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
  { id: "party", name: "Nhân vật chính · Áo tiệc", cat: "Tiệc & Nhóm", price: 239000, colors: ["black", "white", "rust", "cream"], badge: "Hot nhóm", ph: "VD: Sinh nhật Minh 25t", desc: "Chốt tiệc sinh nhật, chia tay độc thân hay tụ họp hội bạn. In thêm tên chủ tiệc miễn phí." },
  { id: "sport", name: "Team Pickleball / Chạy bộ", cat: "Thể thao", price: 239000, colors: ["navy", "black", "white", "olive"], badge: "Mới", ph: "VD: Thủ Đức Club", desc: "Áo nhóm CLB thể thao, đánh kèo cuối tuần. Đặt từ 2 áo giảm 20k/áo, từ 5 áo giảm 40k/áo." },
  { id: "sen", name: "Sen của Boss", cat: "Thú cưng", price: 239000, colors: ["cream", "white", "black", "rust"], badge: "Bán chạy", ph: "VD: Boss Mướp", desc: "Dành cho hội nuôi mèo cún. Gõ tên Boss hoặc gửi ảnh bé qua Zalo để ghép lên áo." },
  { id: "deadline", name: "Deadline là bạn", cat: "Nghề nghiệp", price: 229000, colors: ["black", "white", "navy", "gray"], ph: "VD: Dev Team", desc: "Cho dân văn phòng, IT, sinh viên chạy đồ án. Thêm tên phòng ban hoặc team bên dưới." },
  { id: "home", name: "Quê tôi — tự đổi tên tỉnh", cat: "Quê hương", price: 229000, colors: ["white", "black", "rust", "navy"], badge: "Tự đổi tên", ph: "VD: THỦ ĐỨC / ĐÀ NẴNG", replace: true, desc: "Gõ tên quận, tỉnh, quê hương của bạn — chữ lớn trên áo sẽ đổi theo ngay." },
  { id: "family", name: "Team Gia Đình", cat: "Gia đình", price: 239000, colors: ["white", "cream", "black", "rust"], badge: "Quà tặng", ph: "VD: Nhà Bống", desc: "Quà tặng bố mẹ, áo đồng phục gia đình đi chơi. In thêm tên nhà mình miễn phí." },
  { id: "xinvia", name: "Xin vía đỗ", cat: "Sinh viên", price: 219000, colors: ["white", "black", "rust", "cream"], ph: "VD: K26 – Làng ĐH", desc: "Áo may mắn mùa thi, bảo vệ đồ án. In thêm tên lớp, khóa học cho cả hội." },
  { id: "coffee", name: "Cà phê trước, nói sau", cat: "Câu chữ", price: 219000, colors: ["white", "cream", "olive", "black"], ph: "VD: Sáng nay chưa uống", desc: "Câu cửa miệng của mọi buổi sáng. Thêm tên quán hoặc biệt danh nếu thích." },
];
const CATS = ["Tất cả", ...new Set(PRODUCTS.map((p) => p.cat))];

function renderItemSVG(item) {
  const o = { ink: inkFor(item.color), accent: accentFor(item.color), bg: COLORS[item.color].hex, custom: item.custom };
  if (item.pid === "studio") return shirtSVG(item.color, DESIGNS.studio({ ...item.design, ink: item.design.ink }), item.name);
  return shirtSVG(item.color, DESIGNS[item.pid](o), item.name);
}

/* ---------- Đổi mới: Xuất ảnh PNG & Share link có sẵn tên khách ---------- */
function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function downloadShirtPNG(svgEl, filename = "mau-ao.png") {
  if (!svgEl) return toast("Chưa có mẫu áo để xuất ảnh.");
  try {
    const clone = svgEl.cloneNode(true);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", "300");
    clone.setAttribute("height", "320");
    const svgStr = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      try {
        const cv = document.createElement("canvas");
        cv.width = 900;
        cv.height = 960;
        const ctx = cv.getContext("2d");
        ctx.fillStyle = "#efe9de";
        roundRectPath(ctx, 0, 0, cv.width, cv.height, 44);
        ctx.fill();
        ctx.drawImage(img, 75, 48, 750, 800);
        ctx.fillStyle = "#5c534a";
        ctx.font = "700 26px system-ui, -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${CONFIG.shopName} · In từ 1 chiếc`, 450, 912);
        const safeName = filename.replace(/[^a-z0-9-_]+/gi, "-").replace(/^-+|-+$/g, "") || "mau-ao";
        const a = document.createElement("a");
        a.download = safeName + ".png";
        a.href = cv.toDataURL("image/png");
        document.body.appendChild(a);
        a.click();
        a.remove();
        toast("Đã tải ảnh mẫu PNG — thả ngay vào bình luận nhé!");
      } catch {
        toast("Trình duyệt chặn xuất ảnh này — bạn chụp màn hình gửi khách nhé.");
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      toast("Không thể xuất PNG — thử lại hoặc chụp màn hình nhé.");
    };
    img.src = url;
  } catch {
    toast("Chưa xuất được ảnh PNG — bạn chụp màn hình gửi khách nhé.");
  }
}
function buildShareUrl(params) {
  const base = location.href.split("?")[0].split("#")[0];
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && String(v).trim() !== "") sp.set(k, String(v).trim());
  });
  return `${base}?${sp.toString()}`;
}
function copyShareUrl(params) {
  const link = buildShareUrl(params);
  copyText(link, "Đã copy link mẫu — gửi cho khách xem tên của họ nhé!");
}

/* ---------- Thông tin shop ---------- */
function applyConfig() {
  $$("#shop-name, [data-shop-name]").forEach((el) => (el.textContent = CONFIG.shopName));
  const phone = $("#f-phone");
  phone.href = "tel:" + CONFIG.phone;
  phone.textContent = CONFIG.phone.replace(/(\d{4})(\d{3})(\d+)/, "$1 $2 $3");
  $("#f-location").textContent = CONFIG.location;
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
      <div class="card-tile">${p.badge ? `<span class="badge ${p.badge === "Hot nhóm" || p.badge === "Bán chạy" ? "hot" : ""}">${p.badge}</span>` : ""}${shirtSVG(color, design, p.name)}</div>
      <span class="card-name">${esc(p.name)}</span>
      <span class="card-meta"><span class="card-price">${vnd(p.price)}</span><span class="dots">${p.colors.map((c) => `<i style="background:${COLORS[c].hex}" title="${COLORS[c].name}"></i>`).join("")}</span></span>
      <span class="card-sold">In thêm tên miễn phí · Từ 2 áo −20k/áo</span>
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
function openProduct(pid, preset = {}) {
  const p = PRODUCTS.find((x) => x.id === pid);
  if (!p) return;
  const initColor = preset.color && COLORS[preset.color] ? preset.color : p.colors[0];
  const initText = typeof preset.custom === "string" ? preset.custom.slice(0, 24) : "";
  Object.assign(pd, { p, color: initColor, size: store.get("lastSize", null), qty: 1, custom: initText });
  $("#pd-cat").textContent = p.cat;
  $("#pd-name").textContent = p.name;
  $("#pd-price").innerHTML = vnd(p.price) + (p.was ? `<s>${vnd(p.was)}</s>` : "");
  $("#pd-desc").textContent = p.desc;
  $("#pd-custom").value = initText;
  $("#pd-custom").placeholder = p.ph;
  $("#pd-custom-wrap .lbl").firstChild.textContent = p.replace ? "Tên quận / tỉnh / quê của bạn " : "Thêm tên / chữ riêng ";
  $("#pd-eta").textContent = "Nhận hàng dự kiến: " + eta() + " (HCM nhanh hơn)";
  renderPD();
  const d = $("#product-dialog");
  if (!d.open) d.showModal();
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
$("#pd-png").addEventListener("click", () => {
  if (!pd.p) return;
  downloadShirtPNG($("#pd-stage svg"), `${pd.p.id}-${pd.custom || pd.color}`);
});
$("#pd-share").addEventListener("click", () => {
  if (!pd.p) return;
  copyShareUrl({ m: pd.p.id, c: pd.color, t: pd.custom });
});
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
const st = { line1: "Nhà Mình", line2: "Thủ Đức 2026", font: "be", ink: "#1f1d1c", color: "cream", img: null, size: store.get("lastSize", null) };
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
$("#st-png").addEventListener("click", () => {
  downloadShirtPNG($("#studio-stage svg"), `tu-thiet-ke-${st.line1 || st.color}`);
});
$("#st-share").addEventListener("click", () => {
  copyShareUrl({ studio: 1, l1: st.line1, l2: st.line2, f: st.font, ink: st.ink, c: st.color });
  if (st.img) toast("Link chỉ mang chữ & màu — ảnh riêng bạn gửi thêm qua Zalo nhé!");
});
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

/* ---------- Giỏ hàng, Combo & Cọc 50% ---------- */
let cart = store.get("cart", []);
const totalQty = () => cart.reduce((s, i) => s + i.qty, 0);
const comboDiscountPerShirt = (qty) => (qty >= 5 ? 40000 : qty >= 2 ? 20000 : 0);
const subtotal = () => cart.reduce((s, i) => s + i.price * i.qty, 0);
const comboDiscount = () => comboDiscountPerShirt(totalQty()) * totalQty();
const shipping = () => (totalQty() === 0 || totalQty() >= CONFIG.freeshipFromQty ? 0 : CONFIG.shipFee);
function selectedPayMethod() {
  return $("input[name=pay]:checked")?.value || "Cọc 50% + COD";
}
function calcOrderTotals(pay = selectedPayMethod()) {
  const qty = totalQty();
  const sub = subtotal();
  const disc = comboDiscount();
  const ship = shipping();
  const prepayDisc = qty > 0 && pay === "CK 100%" ? CONFIG.prepayDiscount : 0;
  const grandTotal = Math.max(0, sub - disc + ship - prepayDisc);
  const payNow = qty === 0 ? 0 : pay === "CK 100%" ? grandTotal : Math.ceil((grandTotal * CONFIG.depositRate) / 1000) * 1000;
  const codLeft = Math.max(0, grandTotal - payNow);
  return { qty, sub, disc, ship, prepayDisc, grandTotal, payNow, codLeft, pay };
}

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
  const t = calcOrderTotals();
  $("#cart-count").textContent = t.qty;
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

  let fsText, fsPct, fsOk = false;
  if (t.qty < 2) {
    fsText = "Mua thêm <b>1 áo</b> để <b>giảm 20k/áo &amp; Freeship</b>";
    fsPct = (t.qty / 2) * 50;
  } else if (t.qty < 5) {
    fsText = `Đã giảm <b>20k/áo &amp; Freeship</b> · Thêm <b>${5 - t.qty} áo</b> để giảm <b>40k/áo</b>`;
    fsPct = 50 + ((t.qty - 2) / 3) * 50;
    fsOk = true;
  } else {
    fsText = "Đơn nhóm đã đạt mức giảm tối đa: <b>−40k/áo &amp; Freeship</b>";
    fsPct = 100;
    fsOk = true;
  }
  $("#freeship").classList.toggle("ok", fsOk);
  $("#freeship-text").innerHTML = fsText;
  $("#freeship-fill").style.width = Math.min(100, fsPct) + "%";

  $("#t-sub").textContent = vnd(t.sub);
  const totalDisc = t.disc + t.prepayDisc;
  $("#t-disc-row").hidden = totalDisc <= 0;
  $("#t-disc").textContent = "−" + vnd(totalDisc);
  $("#t-ship").textContent = t.ship ? vnd(t.ship) : "Miễn phí";
  $("#t-total").textContent = vnd(t.grandTotal);

  const inCheckout = !$("#checkout-form").hidden && t.qty > 0;
  $("#t-paynow-row").hidden = !inCheckout;
  $("#t-cod-row").hidden = !inCheckout || t.codLeft <= 0;
  $("#t-paynow").textContent = vnd(t.payNow);
  $("#t-cod").textContent = vnd(t.codLeft);

  $("#cart-next").disabled = cart.length === 0;
  $("#cart-next").textContent = $("#checkout-form").hidden ? "Đặt hàng" : `Chốt đơn · ${vnd(t.grandTotal)}`;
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
$("#checkout-form").addEventListener("change", (e) => {
  if (e.target.name === "pay") renderCart();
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

/* ---------- Đặt hàng & VietQR ---------- */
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
  btn.textContent = "Đang tạo đơn…";

  const code = "BA" + Date.now().toString().slice(-6);
  const t = calcOrderTotals();
  const customer = { name: $("#co-name").value.trim(), phone: $("#co-phone").value.trim(), address: $("#co-address").value.trim() };
  const order = {
    code, createdAt: new Date().toISOString(), ...customer,
    note: $("#co-note").value.trim(),
    payment: t.pay,
    items: cart.map((i) => ({ name: i.name, color: COLORS[i.color].name, size: i.size, qty: i.qty, price: i.price, custom: i.custom || "", font: i.design ? FONTS[i.design.font].label : "", image: i.design?.img || "" })),
    subtotal: t.sub, comboDiscount: t.disc, prepayDiscount: t.prepayDisc, shipping: t.ship, total: t.grandTotal, payNow: t.payNow, codLeft: t.codLeft,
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
  $("#done-paynow").textContent = vnd(order.payNow);
  $("#done-cod").textContent = order.codLeft > 0 ? vnd(order.codLeft) : "0đ (đã trả đủ)";
  renderVietQR(order.payNow, code);
  showView("done");
}
function renderVietQR(amount, code) {
  const box = $("#done-qr");
  const { id, account, name } = CONFIG.bank;
  if (id && account && amount > 0) {
    const qrUrl = `https://img.vietqr.io/image/${encodeURIComponent(id)}-${encodeURIComponent(account)}-compact2.png?amount=${Math.round(amount)}&addInfo=${encodeURIComponent(code)}&accountName=${encodeURIComponent(name || CONFIG.shopName)}`;
    box.innerHTML = `<img src="${qrUrl}" alt="Mã VietQR thanh toán đơn ${esc(code)}" width="220" height="220" loading="lazy" /><p class="muted" style="font-size:12px">Nội dung CK: <b>${esc(code)}</b> · ${esc(id.toUpperCase())} ${esc(account)}</p>`;
  } else {
    box.innerHTML = `<p class="qr-note">Nhấn nút <b>Gửi đơn qua Zalo</b> bên dưới — shop gửi STK nhận cọc <b>${vnd(amount)}</b> và ảnh duyệt mẫu ngay!</p>`;
  }
}
let lastOrderText = "";
function orderText(o) {
  const lines = [
    `Đơn ${o.code} — ${o.name} — ${o.phone}`,
    o.address,
    ...o.items.map((i) => `• ${i.name} (${i.color}, size ${i.size}) x${i.qty}${i.custom ? ` — "${i.custom}"` : ""}`),
  ];
  if (o.note) lines.push(`Ghi chú: ${o.note}`);
  if (o.comboDiscount > 0) lines.push(`Giảm combo nhóm: -${vnd(o.comboDiscount)}`);
  if (o.prepayDiscount > 0) lines.push(`Giảm CK 100%: -${vnd(o.prepayDiscount)}`);
  lines.push(`Tổng: ${vnd(o.total)} (${o.payment})`);
  lines.push(`Cần cọc/CK trước: ${vnd(o.payNow)} | Còn lại COD: ${vnd(o.codLeft)}`);
  return lines.join("\n");
}
$("#done-zalo").addEventListener("click", () => {
  if (lastOrderText) copyText(lastOrderText, "Đã copy nội dung đơn — dán vào Zalo gửi shop nhé!");
});

/* ---------- Đóng hộp thoại ---------- */
document.addEventListener("click", (e) => {
  const c = e.target.closest("[data-close]");
  if (c) c.closest("dialog")?.close();
});
$$("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));

/* ---------- Mở sẵn mẫu có tên khách từ URL ---------- */
function applyUrlParams() {
  const sp = new URLSearchParams(location.search);
  const m = sp.get("m");
  if (m && PRODUCTS.some((p) => p.id === m)) {
    openProduct(m, { color: sp.get("c") || "", custom: sp.get("t") || "" });
    return;
  }
  if (sp.get("studio") === "1") {
    const l1 = sp.get("l1");
    const l2 = sp.get("l2");
    const f = sp.get("f");
    const ink = sp.get("ink");
    const c = sp.get("c");
    if (l1 !== null) { st.line1 = l1.slice(0, 18); $("#st-line1").value = st.line1; }
    if (l2 !== null) { st.line2 = l2.slice(0, 28); $("#st-line2").value = st.line2; }
    if (f && FONTS[f]) st.font = f;
    if (ink && /^#[0-9a-f]{6}$/i.test(ink)) st.ink = ink;
    if (c && COLORS[c]) st.color = c;
    renderStudio();
    setTimeout(() => $("#tu-thiet-ke").scrollIntoView({ behavior: "smooth" }), 120);
  }
}

/* ---------- Khởi động ---------- */
applyConfig();
renderChips();
renderGrid();
renderStudio();
renderCart();
applyUrlParams();
