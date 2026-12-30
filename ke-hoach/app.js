/* Bán Áo In — Trung tâm vận hành POD 0 đồng (Thuần JS, lưu localStorage) */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const vnd = (n) => Math.round(n).toLocaleString("vi-VN") + "đ";
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const compact = (n) => {
    const sign = n < 0 ? "−" : "";
    const a = Math.abs(n);
    if (a >= 1e6) return sign + (a / 1e6).toLocaleString("vi-VN", { maximumFractionDigits: 1 }) + "tr";
    if (a >= 1e3) return sign + Math.round(a / 1e3).toLocaleString("vi-VN") + "k";
    return sign + Math.round(a) + "đ";
  };

  let toastTimer;
  function toast(msg) {
    const t = $("#kh-toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }
  function copyText(text, btn) {
    const done = () => {
      if (btn) {
        const old = btn.textContent;
        btn.textContent = "Đã copy ✓";
        btn.classList.add("copied");
        setTimeout(() => { btn.textContent = old; btn.classList.remove("copied"); }, 1600);
      }
      toast("Đã copy — dán dùng ngay!");
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done));
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, onOk) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); onOk(); } catch { toast("Chưa copy tự động được — hãy bôi đen để copy."); }
    ta.remove();
  }

  /* ---------- 01 DÒNG TIỀN 0 ĐỒNG ---------- */
  const ids = ["price", "qty", "base", "dep", "ship", "weekly"];
  const inputs = Object.fromEntries(ids.map((k) => [k, $("#in-" + k)]));
  const fmt = {
    price: vnd,
    qty: (v) => v + " áo",
    base: vnd,
    dep: (v) => v + "%",
    ship: vnd,
    weekly: (v) => v + " đơn",
  };
  const paintRange = (el) => {
    const p = ((el.value - el.min) / (el.max - el.min)) * 100;
    el.style.setProperty("--p", p + "%");
  };

  function calcMoney() {
    const v = Object.fromEntries(ids.map((k) => [k, parseFloat(inputs[k].value)]));
    ids.forEach((k) => { $("#out-" + k).textContent = fmt[k](v[k]); paintRange(inputs[k]); });

    const comboPer = v.qty >= 5 ? 40000 : v.qty >= 2 ? 20000 : 0;
    const unitSale = Math.max(0, v.price - comboPer);
    const revenue = unitSale * v.qty; // tiền hàng thực thu (chưa tính ship khách trả thêm nếu 1 áo)
    const factoryCost = v.base * v.qty;
    const shipCost = v.ship; // phần phí ship shop chịu / hỗ trợ
    const deposit = Math.ceil((revenue * (v.dep / 100)) / 1000) * 1000;
    const cod = Math.max(0, revenue - deposit);
    const ownCashNeeded = Math.max(0, factoryCost - deposit);
    const profitOrder = revenue - factoryCost - shipCost;
    const profitUnit = profitOrder / v.qty;
    const profitMonth = profitOrder * v.weekly * 4;

    const banner = $("#cash-banner");
    banner.classList.toggle("warn", ownCashNeeded > 0);
    if (ownCashNeeded === 0) {
      $("#k-cashneeded").textContent = "0đ 🎉 (Tiền cọc đủ trả xưởng)";
      const surplus = deposit - factoryCost;
      $("#k-cashnote").textContent = `Cọc ${vnd(deposit)} − gốc xưởng ${vnd(factoryCost)} = còn dư ${vnd(surplus)} ngay khi khách cọc.`;
    } else {
      $("#k-cashneeded").textContent = `Thiếu ${vnd(ownCashNeeded)} / đơn`;
      const minPct = Math.min(100, Math.ceil(((factoryCost / Math.max(1, revenue)) * 100) / 10) * 10);
      $("#k-cashnote").textContent = `Tiền cọc chưa đủ trả gốc xưởng ${vnd(factoryCost)}. Hãy tăng % cọc lên ít nhất ${minPct}% để giữ vốn 0đ!`;
    }

    $("#k-deposit").textContent = vnd(deposit);
    $("#k-cod").textContent = vnd(cod);
    $("#k-profit-order").textContent = (profitOrder >= 0 ? "+" : "") + vnd(profitOrder);
    $("#k-profit-month").textContent = (profitMonth >= 0 ? "+" : "") + compact(profitMonth);
    $("#hero-profit-unit").textContent = (profitUnit >= 0 ? "+" : "") + compact(profitUnit);

    const comboNote = comboPer > 0 ? ` (đã áp giảm combo −${vnd(comboPer)}/áo → ${vnd(unitSale)}/áo)` : "";
    if (profitOrder <= 0) {
      $("#k-verdict").textContent = `Cảnh báo lỗ ${vnd(Math.abs(profitOrder))}/đơn${comboNote}. Hãy tăng giá bán hoặc chọn xưởng giá gốc tốt hơn.`;
    } else {
      $("#k-verdict").textContent = `Lãi ròng ${vnd(profitUnit)}/áo${comboNote}. Chốt ${v.weekly} đơn/tuần × 4 tuần = khoảng ${vnd(profitMonth)}/tháng.`;
    }

    const parts = [
      { name: "Gốc xưởng (phôi+in)", val: factoryCost, color: "hsl(26 12% 30%)" },
      { name: "Ship shop hỗ trợ", val: shipCost, color: "hsl(30 14% 55%)" },
      { name: profitOrder >= 0 ? "Lãi ròng" : "Lỗ", val: Math.abs(profitOrder), color: profitOrder >= 0 ? "hsl(152 45% 36%)" : "hsl(14 80% 42%)" },
    ];
    const barSum = Math.max(1, parts.reduce((s, p) => s + p.val, 0));
    $("#bd-total").textContent = vnd(revenue);
    $("#bd-bar").innerHTML = parts
      .map((p) => `<div style="flex:0 0 ${(p.val / barSum) * 100}%;background:${p.color}" title="${p.name}: ${vnd(p.val)}"></div>`)
      .join("");
    $("#bd-legend").innerHTML = parts
      .map((p) => `<li><i style="background:${p.color}"></i>${p.name}<b>${p.name === "Lỗ" ? "−" : ""}${vnd(p.val)}</b></li>`)
      .join("");
  }
  ids.forEach((k) => inputs[k].addEventListener("input", calcMoney));
  calcMoney();

  /* ---------- NÚT COPY KỊCH BẢN ---------- */
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-copy]");
    if (!btn) return;
    const el = $("#" + btn.dataset.copy);
    if (el) copyText(el.textContent.trim(), btn);
  });

  /* ---------- 04 SỔ ĐƠN MINI (localStorage, 0 database) ---------- */
  const ORDER_KEY = "banaoin.orders_v1";
  const STATUSES = ["Chờ cọc", "Đã đẩy xưởng", "Đang giao", "Hoàn tất", "Hủy"];
  const SAMPLE_ROW = {
    id: "sample-1",
    date: "Mẫu",
    customer: "Minh Anh · 09xx xxx 123",
    item: "Áo tiệc đen L (x2)",
    total: 438000,
    deposit: 219000,
    cost: 235000,
    status: "Đã đẩy xưởng",
    isSample: true,
  };
  function loadOrders() {
    try {
      const raw = localStorage.getItem(ORDER_KEY);
      if (raw === null) return [SAMPLE_ROW];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  let orders = loadOrders();
  function saveOrders() {
    try { localStorage.setItem(ORDER_KEY, JSON.stringify(orders)); } catch { toast("Bộ nhớ trình duyệt đầy, hãy xuất CSV!"); }
  }
  function renderLedger() {
    const activeCount = orders.filter((o) => ["Chờ cọc", "Đã đẩy xưởng", "Đang giao"].includes(o.status)).length;
    const realOrders = orders.filter((o) => o.status !== "Hủy");
    const totalDep = realOrders.reduce((s, o) => s + (Number(o.deposit) || 0), 0);
    const totalProfit = realOrders.reduce((s, o) => s + ((Number(o.total) || 0) - (Number(o.cost) || 0)), 0);

    $("#ld-count").textContent = String(orders.length);
    $("#ld-deposit").textContent = vnd(totalDep);
    $("#ld-profit").textContent = (totalProfit >= 0 ? "+" : "") + vnd(totalProfit);
    $("#ld-active").textContent = String(activeCount);

    const body = $("#ledger-body");
    if (!orders.length) {
      body.innerHTML = `<tr><td colspan="9" class="empty-cell">Chưa có đơn nào. Điền form phía trên để ghi đơn đầu tiên!</td></tr>`;
      return;
    }
    body.innerHTML = orders.map((o) => {
      const profit = (Number(o.total) || 0) - (Number(o.cost) || 0);
      const opts = STATUSES.map((s) => `<option value="${s}" ${o.status === s ? "selected" : ""}>${s}</option>`).join("");
      return `<tr class="${o.isSample ? "is-sample" : ""}" data-id="${esc(o.id)}">
        <td class="mono">${esc(o.date)}</td>
        <td>${esc(o.customer)}${o.isSample ? ' <small class="sample-badge">mẫu</small>' : ""}</td>
        <td>${esc(o.item)}</td>
        <td class="mono">${vnd(o.total)}</td>
        <td class="mono">${vnd(o.deposit)}</td>
        <td class="mono">${vnd(o.cost)}</td>
        <td class="mono ${profit >= 0 ? "pos" : "neg"}">${profit >= 0 ? "+" : ""}${vnd(profit)}</td>
        <td><select class="status-sel" data-act="status" aria-label="Đổi trạng thái">${opts}</select></td>
        <td><button type="button" class="del-btn" data-act="del" aria-label="Xóa đơn">×</button></td>
      </tr>`;
    }).join("");
  }

  $("#ledger-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const customer = $("#ld-in-customer").value.trim();
    const item = $("#ld-in-item").value.trim();
    const total = Math.max(0, Number($("#ld-in-total").value) || 0);
    const deposit = Math.max(0, Number($("#ld-in-dep").value) || 0);
    const cost = Math.max(0, Number($("#ld-in-cost").value) || 0);
    const status = $("#ld-in-status").value;
    if (!customer || !item) return;
    const d = new Date();
    const date = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
    orders.unshift({ id: "o-" + Date.now(), date, customer, item, total, deposit, cost, status });
    saveOrders();
    renderLedger();
    e.target.reset();
    toast("Đã thêm đơn vào sổ!");
  });

  $("#ledger-body").addEventListener("change", (e) => {
    if (e.target.dataset.act !== "status") return;
    const id = e.target.closest("tr").dataset.id;
    const row = orders.find((o) => o.id === id);
    if (row) { row.status = e.target.value; saveOrders(); renderLedger(); }
  });
  $("#ledger-body").addEventListener("click", (e) => {
    if (e.target.dataset.act !== "del") return;
    const id = e.target.closest("tr").dataset.id;
    orders = orders.filter((o) => o.id !== id);
    saveOrders();
    renderLedger();
    toast("Đã xóa dòng khỏi sổ.");
  });
  $("#btn-clear-sample").addEventListener("click", () => {
    const before = orders.length;
    orders = orders.filter((o) => !o.isSample);
    saveOrders();
    renderLedger();
    toast(orders.length < before ? "Đã xóa dữ liệu mẫu!" : "Không còn dữ liệu mẫu nào.");
  });
  $("#btn-export-csv").addEventListener("click", () => {
    const header = ["Ngày", "Khách & SĐT", "Mẫu / Size / SL", "Tổng thu", "Đã cọc", "Trả xưởng + ship", "Lãi ròng", "Trạng thái"];
    const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = orders.map((o) => {
      const profit = (Number(o.total) || 0) - (Number(o.cost) || 0);
      return [o.date, o.customer, o.item, o.total, o.deposit, o.cost, profit, o.status].map(cell).join(",");
    });
    const csv = "\uFEFF" + [header.map(cell).join(","), ...rows].join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `so-don-ban-ao-in-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    toast("Đã xuất file CSV (mở Excel không lỗi tiếng Việt)!");
  });
  renderLedger();

  /* ---------- CHECKLIST 7 NGÀY ---------- */
  const TODOS = [
    "Nhắn Zalo Xưởng May LAVA (0386 458 218) & Áo Thun Thông Điệp hỏi giá CTV 1 áo + dán phiếu PDF",
    "Sửa phone, zalo và STK VietQR trong CONFIG của shop.js (chỉ 3 dòng)",
    "Bật GitHub Pages miễn phí để có link web tạo ảnh mẫu PNG gửi khách",
    "Cài app GHTK hoặc GHN bằng CCCD (để tạo đơn lấy hàng ngay tại kho xưởng)",
    "Đăng 3 bài mồi đầu tiên vào FB Group ngách / Thủ Đức + 1 bài Threads + 1 tin Marketplace",
    "Trả ảnh PNG / Link có sẵn tên cho mọi bình luận hỏi mẫu trong vòng 2 giờ",
    "Chốt đơn đầu tiên: thu cọc 50%, chuyển gốc xưởng, gửi file PDF mã vận đơn",
    "Xin xưởng chụp 1 tấm ảnh áo thật trước khi giao để làm bằng chứng chốt 10 đơn kế tiếp",
  ];
  const TODO_KEY = "banaoin.todo_v2";
  const done = new Set(JSON.parse(localStorage.getItem(TODO_KEY) || "[]"));
  $("#todo").innerHTML = TODOS.map((t, i) =>
    `<li><label for="todo-${i}"><input type="checkbox" id="todo-${i}" data-i="${i}" ${done.has(i) ? "checked" : ""}/><span>${t}</span></label></li>`
  ).join("");
  $("#todo").addEventListener("change", (e) => {
    const i = +e.target.dataset.i;
    e.target.checked ? done.add(i) : done.delete(i);
    localStorage.setItem(TODO_KEY, JSON.stringify([...done]));
  });

  /* ---------- NAV & REVEAL ---------- */
  const navLinks = [...document.querySelectorAll(".nav a[href^='#']")];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["tien", "xuong", "kenh", "sodon", "morong"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) spy.observe(el);
  });

  const revealEls = document.querySelectorAll(".section-head, .panel, .timeline li, .role, .capital, .warn-box");
  revealEls.forEach((el) => el.classList.add("reveal"));
  const rv = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); rv.unobserve(en.target); } });
  }, { threshold: 0.1 });
  revealEls.forEach((el) => rv.observe(el));
})();
