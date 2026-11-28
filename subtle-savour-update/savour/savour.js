(function () {
  var form = document.getElementById("sv-form");
  if (!form) return;
  var rupees = function (n) { return "₹" + n.toLocaleString("en-IN"); };
  var totalEl = document.getElementById("sv-total");
  var err = document.getElementById("sv-qty-err");
  var giftBox = document.getElementById("sv-gift");
  var addrWrap = document.getElementById("sv-addr-wrap");
  var addr = form.querySelector("[name='Delivery address']");

  var next = form.querySelector("[name=_next]");
  if (next) next.value = new URL("thanks.html", location.href).href;

  function jarPrice() { var j = form.querySelector("[name=Jar]:checked"); return j ? +j.getAttribute("data-price") : 0; }
  function qtys() {
    return Array.prototype.map.call(form.querySelectorAll(".sv-qty"), function (q) {
      var inp = q.querySelector("input"); var v = Math.max(0, Math.min(50, parseInt(inp.value, 10) || 0));
      return { item: q.getAttribute("data-item"), n: v, input: inp };
    });
  }
  function update() {
    var p = jarPrice(), jars = 0, lines = [];
    qtys().forEach(function (q) { jars += q.n; if (q.n) lines.push(q.n + " × " + q.item); });
    var total = p * jars;
    totalEl.textContent = rupees(total);
    var jar = form.querySelector("[name=Jar]:checked");
    form.querySelector("[name=Order]").value = lines.length ? lines.join(", ") + " – " + (jar ? jar.value : "") : "";
    form.querySelector("[name='Laddoos total']").value = rupees(total) + " + shipping at actuals";
    if (jars) err.hidden = true;
    return jars;
  }
  function setGift(on) {
    giftBox.hidden = !on;
    giftBox.querySelectorAll("input,textarea").forEach(function (el) {
      if (el.name === "Gift to – name" || el.name === "Gift to – address" || el.name === "Gift to – phone") el.required = on;
    });
    addrWrap.hidden = on; addr.required = !on;
    if (on) addr.value = "";
  }

  form.addEventListener("click", function (e) {
    var b = e.target.closest(".sv-qty button");
    if (!b) return;
    var inp = b.parentNode.querySelector("input");
    inp.value = Math.max(0, Math.min(50, (parseInt(inp.value, 10) || 0) + +b.getAttribute("data-d")));
    update();
  });
  form.addEventListener("input", update);
  form.addEventListener("change", function (e) {
    if (e.target.name === "Who is it for") setGift(e.target.value !== "For me");
    update();
  });

  // "Order Gond Pinni" / "Send it as a gift" buttons pre-fill the form
  document.querySelectorAll("[data-pick]").forEach(function (a) {
    a.addEventListener("click", function () {
      var q = form.querySelector(".sv-qty[data-item='" + a.getAttribute("data-pick") + "'] input");
      if (q && (+q.value || 0) < 1) q.value = 1;
      update();
    });
  });
  document.querySelectorAll("[data-gift]").forEach(function (a) {
    a.addEventListener("click", function () {
      var g = form.querySelector("[name='Who is it for'][value='A gift for someone']");
      g.checked = true; setGift(true);
    });
  });

  form.addEventListener("submit", function (e) {
    if (!update()) {
      e.preventDefault(); err.hidden = false;
      err.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    if (!form.checkValidity()) { e.preventDefault(); form.reportValidity(); }
  });

  update();
})();
