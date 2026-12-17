/* Installment Manager — data saved in localStorage (browser-only demo). */
(function () {
  "use strict";

  var STORAGE_KEY = "installmentManager.customers.v1";
  var $ = function (id) { return document.getElementById(id); };

  // ---------- data layer ----------
  function loadCustomers() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }
  function saveCustomers(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      toast("Save nahi ho saka — storage full ho sakta hai.");
    }
  }

  var customers = loadCustomers();

  // ---------- helpers ----------
  function money(n) {
    return "Rs " + Number(n).toLocaleString("en-PK");
  }
  function remaining(c) {
    return Math.max(0, c.total - c.paid);
  }
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { t.hidden = true; }, 2600);
  }

  // ---------- stats ----------
  function renderStats() {
    var paid = 0, rem = 0;
    customers.forEach(function (c) {
      paid += c.paid;
      rem += remaining(c);
    });
    $("statCustomers").textContent = customers.length;
    $("statPaid").textContent = paid;
    $("statRemaining").textContent = rem;
  }

  // ---------- list rendering ----------
  var tpl = $("customerCardTpl");

  function renderList() {
    var query = $("search").value.trim().toLowerCase();
    var filter = $("filter").value;

    var visible = customers.filter(function (c) {
      var matches = !query ||
        c.name.toLowerCase().indexOf(query) !== -1 ||
        c.item.toLowerCase().indexOf(query) !== -1;
      var statusOk =
        filter === "all" ||
        (filter === "pending" && remaining(c) > 0) ||
        (filter === "clear" && remaining(c) === 0);
      return matches && statusOk;
    });

    var list = $("customerList");
    list.innerHTML = "";

    if (customers.length === 0) {
      $("emptyState").hidden = false;
      return;
    }
    $("emptyState").hidden = true;

    visible.forEach(function (c) {
      list.appendChild(renderCard(c));
    });
  }

  function renderCard(c) {
    var node = tpl.content.cloneNode(true);
    var card = node.querySelector(".customer-card");
    var rem = remaining(c);

    node.querySelector(".cc-name").textContent = c.name;
    node.querySelector(".cc-meta").textContent =
      c.item + (c.phone ? " — " + c.phone : "") + " — " + money(c.amount) + "/month";

    var pct = c.total ? Math.round((c.paid / c.total) * 100) : 0;
    node.querySelector(".progress-fill").style.width = pct + "%";
    node.querySelector(".progress-fill").setAttribute("role", "img");
    node.querySelector(".progress-fill").setAttribute("aria-label", pct + "% paid");

    var count = node.querySelector(".cc-count");
    if (rem === 0) {
      count.innerHTML = "";
      var done = document.createElement("span");
      done.className = "cc-done";
      done.textContent = "Poori tarah clear — " + c.paid + "/" + c.total + " installments paid";
      count.appendChild(done);
    } else {
      count.innerHTML = "";
      var s1 = document.createElement("span");
      s1.innerHTML = "<strong>" + c.paid + "/" + c.total + "</strong> paid — ";
      var s2 = document.createElement("span");
      s2.textContent = rem + " installment" + (rem > 1 ? "s" : "") +
        " baqaya (" + money(rem * c.amount) + ")";
      count.append(s1, s2);
    }

    var payBtn = node.querySelector(".act-pay");
    var undoBtn = node.querySelector(".act-undo");
    var msg = node.querySelector(".cc-msg");
    payBtn.disabled = rem === 0;
    undoBtn.disabled = c.paid === 0;

    payBtn.addEventListener("click", function () {
      c.paid += 1;
      saveCustomers(customers);
      msg.textContent = c.name + " ki installment " + c.paid + " record ho gayi.";
      renderAll();
    });
    undoBtn.addEventListener("click", function () {
      c.paid = Math.max(0, c.paid - 1);
      saveCustomers(customers);
      msg.textContent = "Aakhri installment wapas le li gayi.";
      renderAll();
    });
    node.querySelector(".btn-danger").addEventListener("click", function () {
      if (window.confirm(c.name + " ka poora record delete karein?")) {
        customers = customers.filter(function (x) { return x.id !== c.id; });
        saveCustomers(customers);
        toast("Customer delete ho gaya.");
        renderAll();
      }
    });

    return card.parentNode; // <li> from template
  }

  function renderAll() {
    renderStats();
    renderList();
  }

  // ---------- form ----------
  $("customerForm").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var err = $("formError");
    var name = $("cName").value.trim();
    var item = $("cItem").value.trim();
    var total = parseInt($("cTotal").value, 10);
    var amount = parseInt($("cAmount").value, 10);

    if (!name || !item || !total || total < 1 || !amount || amount < 1) {
      err.textContent = "Name, item, total installments aur amount sahi bharein.";
      err.hidden = false;
      return;
    }
    err.hidden = true;

    customers.push({
      id: Date.now() + "" + Math.floor(Math.random() * 1000),
      name: name,
      phone: $("cPhone").value.trim(),
      item: item,
      total: total,
      amount: amount,
      paid: 0
    });
    saveCustomers(customers);
    ev.target.reset();
    $("cName").focus();
    toast(name + " add ho gaya.");
    renderAll();
  });

  $("search").addEventListener("input", renderList);
  $("filter").addEventListener("change", renderList);

  renderAll();
})();