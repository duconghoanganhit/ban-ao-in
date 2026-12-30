/* Bán Áo In — kế hoạch POD: logic tính toán & tương tác */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const vnd = (n) => Math.round(n).toLocaleString("vi-VN") + "đ";
  const compact = (n) => {
    const sign = n < 0 ? "−" : "";
    const a = Math.abs(n);
    if (a >= 1e9) return sign + (a / 1e9).toLocaleString("vi-VN", { maximumFractionDigits: 2 }) + " tỷ";
    if (a >= 1e6) return sign + (a / 1e6).toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + "tr";
    if (a >= 1e3) return sign + Math.round(a / 1e3).toLocaleString("vi-VN") + "k";
    return sign + Math.round(a) + "đ";
  };
  const pct = (n, d = 1) => n.toLocaleString("vi-VN", { maximumFractionDigits: d }) + "%";

  /* ---------- 01 TIỀN ---------- */
  const FEE = 0.03; // phí cổng thanh toán / thu hộ COD
  const ids = ["price", "base", "ship", "budget", "cpc", "cr", "ret"];
  const inputs = Object.fromEntries(ids.map((k) => [k, $("#in-" + k)]));
  const fmtField = {
    price: vnd, base: vnd, ship: vnd, budget: vnd, cpc: vnd,
    cr: (v) => pct(v), ret: (v) => pct(v, 0),
  };

  const paintRange = (el) => {
    const p = ((el.value - el.min) / (el.max - el.min)) * 100;
    el.style.setProperty("--p", p + "%");
  };

  function calcMoney() {
    const v = Object.fromEntries(ids.map((k) => [k, parseFloat(inputs[k].value)]));
    ids.forEach((k) => { $("#out-" + k).textContent = fmtField[k](v[k]); paintRange(inputs[k]); });

    const r = v.ret / 100;
    const clicks = v.budget / v.cpc;
    const orders = clicks * (v.cr / 100); // đơn đặt / ngày
    const delivered = orders * (1 - r);
    const returned = orders * r;
    const fee = FEE * v.price;
    const returnLossEach = v.base + 2 * v.ship;

    const revenue = delivered * v.price;
    const cost = delivered * (v.base + v.ship + fee) + returned * returnLossEach + v.budget;
    const profitDay = revenue - cost;
    const cpa = orders > 0 ? v.budget / orders : Infinity;
    const maxCpa = (1 - r) * (v.price - v.base - v.ship - fee) - r * returnLossEach;

    $("#k-orders").textContent = Math.round(orders * 30).toLocaleString("vi-VN");
    $("#k-revenue").textContent = compact(revenue * 30);
    $("#k-cpa").textContent = isFinite(cpa) ? vnd(cpa) : "—";
    $("#k-maxcpa").textContent = maxCpa > 0 ? vnd(maxCpa) : "Lỗ từ giá";
    $("#hero-breakeven").textContent = maxCpa > 0 ? compact(maxCpa) : "—";

    const box = $("#profit-box");
    $("#k-profit").textContent = (profitDay >= 0 ? "+" : "") + compact(profitDay * 30);
    box.classList.toggle("loss", profitDay < 0);
    let verdict;
    if (maxCpa <= 0) verdict = "Giá bán quá thấp so với giá vốn — không quảng cáo nào cứu được. Tăng giá hoặc tìm xưởng rẻ hơn.";
    else if (profitDay >= 0) verdict = `Có lãi. Mỗi đơn tốn ${vnd(cpa)} quảng cáo, vẫn dưới mức tối đa ${vnd(maxCpa)}. Có thể tăng ngân sách từ từ 20%/ngày.`;
    else verdict = `Đang lỗ: mỗi đơn tốn ${vnd(cpa)} quảng cáo, vượt mức hòa vốn ${vnd(maxCpa)}. Cần CR ≥ ${pct((v.cpc / maxCpa) * 100)} hoặc giảm CPC / tăng giá.`;
    $("#k-verdict").textContent = verdict;

    // Phân bổ trên mỗi đơn giao thành công
    const per = delivered > 0 ? delivered : 1;
    const parts = [
      { name: "Phôi + in", val: v.base, color: "hsl(26 12% 30%)" },
      { name: "Ship", val: v.ship, color: "hsl(30 14% 55%)" },
      { name: "Phí thu hộ 3%", val: fee, color: "hsl(36 20% 72%)" },
      { name: "Quảng cáo", val: v.budget / per, color: "hsl(14 84% 50%)" },
      { name: "Bù hàng hoàn", val: (returned * returnLossEach) / per, color: "hsl(38 85% 55%)" },
    ];
    const used = parts.reduce((s, p) => s + p.val, 0);
    const margin = v.price - used;
    parts.push({ name: margin >= 0 ? "Lãi" : "Lỗ", val: Math.abs(margin), color: margin >= 0 ? "hsl(152 45% 36%)" : "hsl(0 0% 100% / 0)" });
    const total = Math.max(v.price, used);
    $("#bd-price").textContent = vnd(v.price);
    $("#bd-bar").innerHTML = parts
      .filter((p, i) => !(i === parts.length - 1 && margin < 0))
      .map((p) => `<div style="flex:0 0 ${(p.val / total) * 100}%;background:${p.color}" title="${p.name}: ${vnd(p.val)}"></div>`)
      .join("");
    $("#bd-legend").innerHTML = parts
      .map((p) => `<li><i style="background:${p.name === "Lỗ" ? "hsl(14 80% 38%)" : p.color}"></i>${p.name}<b>${p.name === "Lỗ" ? "−" : ""}${vnd(p.val)}</b></li>`)
      .join("");
  }
  ids.forEach((k) => inputs[k].addEventListener("input", calcMoney));
  calcMoney();

  /* ---------- 05 THỬ THÁCH MUA HÀNG ---------- */
  const STAGES = [
    { key: "view", label: "Xem sản phẩm", base: 0.55 },
    { key: "atc", label: "Thêm vào giỏ", base: 0.14 },
    { key: "buy", label: "Đặt mua", base: 0.5 },
  ];
  const STAGE_TITLE = { view: "Khi khách vừa vào trang", atc: "Khi khách xem sản phẩm", buy: "Khi khách thanh toán" };
  const FRICTIONS = [
    { id: "slow", stage: "view", m: 0.7, on: true, t: "Web tải hơn 3 giây trên 4G", d: "Mỗi giây chậm mất ~10% khách" },
    { id: "mockup", stage: "view", m: 0.82, on: true, t: "Chỉ có ảnh mockup, không có ảnh mặc thật", d: "Khách nghi ngờ chất vải, màu in" },
    { id: "size", stage: "atc", m: 0.8, on: true, t: "Không có bảng size theo cân nặng / chiều cao", d: "Sợ không vừa → không mua" },
    { id: "review", stage: "atc", m: 0.82, on: true, t: "Chưa có đánh giá / ảnh khách mặc", d: "Thiếu bằng chứng xã hội" },
    { id: "eta", stage: "atc", m: 0.9, on: false, t: "Không ghi ngày giao dự kiến", d: "“Bao giờ mới có áo?”" },
    { id: "account", stage: "buy", m: 0.75, on: false, t: "Bắt đăng ký tài khoản trước khi mua", d: "Rào cản lớn nhất ở bước cuối" },
    { id: "cod", stage: "buy", m: 0.6, on: false, t: "Không có thanh toán khi nhận hàng (COD)", d: "Khách Việt rất chuộng COD" },
    { id: "shipfee", stage: "buy", m: 0.8, on: true, t: "Phí ship chỉ hiện ở bước cuối", d: "Bất ngờ về giá = bỏ giỏ" },
    { id: "form", stage: "buy", m: 0.88, on: false, t: "Form đặt hàng hơn 6 ô nhập", d: "Chỉ cần: tên, SĐT, địa chỉ, size" },
  ];

  const fList = $("#friction-list");
  fList.innerHTML = STAGES.map((s) =>
    `<p class="f-group">${STAGE_TITLE[s.key]}</p>` +
    FRICTIONS.filter((f) => f.stage === s.key).map((f) =>
      `<label class="toggle" for="fr-${f.id}"><span class="t-text">${f.t}<small>${f.d} · −${Math.round((1 - f.m) * 100)}%</small></span><input type="checkbox" id="fr-${f.id}" ${f.on ? "checked" : ""}/><span class="switch" aria-hidden="true"></span></label>`
    ).join("")
  ).join("");

  const VISITORS = 1000;
  const idealBuyers = VISITORS * STAGES.reduce((a, s) => a * s.base, 1);
  let currentCr = 0;

  function calcFunnel() {
    let n = VISITORS;
    const rows = [{ label: "Vào trang", n }];
    STAGES.forEach((s) => {
      const mult = FRICTIONS.filter((f) => f.stage === s.key && $("#fr-" + f.id).checked).reduce((a, f) => a * f.m, 1);
      n = n * s.base * mult;
      rows.push({ label: s.label, n });
    });
    $("#funnel").innerHTML = rows.map((r) => {
      const w = Math.max((r.n / VISITORS) * 100, 0.6);
      return `<div class="f-row"><span class="f-label">${r.label}</span><div class="f-track"><div class="f-fill" style="width:${w}%"></div></div><span class="f-val">${Math.round(r.n)}</span></div>`;
    }).join("");
    currentCr = (n / VISITORS) * 100;
    $("#f-buyers").textContent = Math.round(n);
    $("#f-cr").textContent = pct(currentCr, 2);
    const lost = Math.round(idealBuyers - n);
    $("#f-lost").textContent = lost > 0 ? lost + " người" : "0 🎉";
  }
  fList.addEventListener("change", calcFunnel);
  calcFunnel();

  $("#apply-cr").addEventListener("click", () => {
    const el = inputs.cr;
    el.value = Math.min(Math.max(Math.round(currentCr * 10) / 10, +el.min), +el.max);
    calcMoney();
    $("#tien").scrollIntoView({ behavior: "smooth" });
    const field = el.closest(".field");
    field.animate([{ background: "hsl(14 80% 93%)" }, { background: "transparent" }], { duration: 1400 });
  });

  /* ---------- CHECKLIST ---------- */
  const TODOS = [
    "Chọn 1 ngách hẹp và viết ra 3 chân dung khách",
    "Hỏi giá 3 xưởng POD (phôi, in, thời gian, lỗi)",
    "Thiết kế 20 mẫu đầu tiên",
    "Đặt 5 áo mẫu, chụp ảnh mặc thật",
    "Mua tên miền, đưa web lên GitHub Pages",
    "Viết bảng size + chính sách đổi trả 7 ngày",
    "Bật COD và hiện phí ship ngay trang sản phẩm",
    "Tặng 3–5 áo cho bạn bè để xin ảnh feedback",
    "Quay 5 video ngắn giới thiệu mẫu áo",
    "Chạy ads test 200k/ngày, đọc số mỗi sáng",
  ];
  const KEY = "banaoin.todo";
  const done = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
  $("#todo").innerHTML = TODOS.map((t, i) =>
    `<li><label for="todo-${i}"><input type="checkbox" id="todo-${i}" data-i="${i}" ${done.has(i) ? "checked" : ""}/><span>${t}</span></label></li>`
  ).join("");
  $("#todo").addEventListener("change", (e) => {
    const i = +e.target.dataset.i;
    e.target.checked ? done.add(i) : done.delete(i);
    localStorage.setItem(KEY, JSON.stringify([...done]));
  });

  /* ---------- NAV & REVEAL ---------- */
  const navLinks = [...document.querySelectorAll(".nav a")];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["tien", "thoigian", "connguoi", "tamly", "thuthach"].forEach((id) => spy.observe(document.getElementById(id)));

  const revealEls = document.querySelectorAll(".section-head, .panel, .timeline li, .role, .persona, .psy-item, .capital");
  revealEls.forEach((el) => el.classList.add("reveal"));
  const rv = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); rv.unobserve(en.target); } });
  }, { threshold: 0.12 });
  revealEls.forEach((el) => rv.observe(el));
})();
