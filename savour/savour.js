(function () {
  var WA_NUMBER = "919899817776";
  var waLink = function (msg) { return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(msg); };
  var rupees = function (n) { return "₹" + n.toLocaleString("en-IN"); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- WhatsApp links with a pre-written message ---------- */
  document.querySelectorAll("[data-wa]").forEach(function (a) {
    var item = a.getAttribute("data-wa-item");
    a.href = waLink(item
      ? "Hi The Subtle Savour! I'd like to order your " + item + ". Please share the details."
      : "Hi The Subtle Savour! I'd like to order your laddoos. Please share the details.");
  });

  /* ---------- Videos: play only while on screen ---------- */
  var autoVids = Array.prototype.slice.call(document.querySelectorAll("video[autoplay], .sv-tile video"));
  if ("IntersectionObserver" in window) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting && !reduceMotion) { if (v.preload === "none") v.preload = "auto"; var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.25 });
    autoVids.forEach(function (v) { if (reduceMotion) v.removeAttribute("autoplay"); vio.observe(v); });
  }

  /* ---------- Product card: hover (or tap) to play the clip ---------- */
  document.querySelectorAll("[data-hoverplay]").forEach(function (box) {
    var v = box.querySelector("video");
    var on = function () { box.classList.add("playing"); v.preload = "auto"; var p = v.play(); if (p && p.catch) p.catch(function () {}); };
    var off = function () { box.classList.remove("playing"); v.pause(); };
    box.addEventListener("mouseenter", on);
    box.addEventListener("mouseleave", off);
    box.addEventListener("click", function () { box.classList.contains("playing") ? off() : on(); });
  });

  /* ---------- Lightbox ---------- */
  var media = [
    { t: "img", src: "images/laddoo-box-top.jpg", alt: "Gond pinnis in an engraved brass box with almonds and seeds" },
    { t: "vid", src: "video/tin-zoom.mp4", poster: "video/tin-zoom.jpg" },
    { t: "img", src: "images/brass-box.jpg", alt: "Pinnis in an engraved brass box with almonds" },
    { t: "vid", src: "video/tin-pick.mp4", poster: "video/tin-pick.jpg" },
    { t: "img", src: "images/opening-box.jpg", alt: "Opening a brass box of pinnis beside jars of seeds" },
    { t: "vid", src: "video/ingredients.mp4", poster: "video/ingredients.jpg" },
    { t: "vid", src: "video/pick-pinni.mp4", poster: "video/pick-pinni.jpg" },
    { t: "img", src: "images/chana-laddoo.jpg", alt: "Chana laddoos stacked on a brass plate" },
    { t: "img", src: "images/pinni-closeup.jpg", alt: "Close-up of pinnis in a brass bowl" }
  ];
  var lb = document.getElementById("sv-lb"), stage = document.getElementById("sv-lb-stage");
  var cur = 0, lastFocus = null;
  function show(i) {
    cur = (i + media.length) % media.length;
    var m = media[cur];
    stage.textContent = "";
    var el;
    if (m.t === "img") { el = document.createElement("img"); el.src = m.src; el.alt = m.alt; }
    else { el = document.createElement("video"); el.src = m.src; el.poster = m.poster; el.muted = true; el.loop = true; el.playsInline = true; el.controls = true; el.autoplay = true; }
    stage.appendChild(el);
  }
  function open(i) {
    lastFocus = document.activeElement;
    lb.hidden = false; document.body.style.overflow = "hidden";
    show(i); lb.querySelector(".sv-lb-x").focus();
  }
  function close() {
    lb.hidden = true; stage.textContent = ""; document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  }
  document.querySelectorAll("[data-lb]").forEach(function (b) {
    b.addEventListener("click", function () { open(+b.getAttribute("data-lb")); });
  });
  lb.querySelector(".sv-lb-x").addEventListener("click", close);
  lb.querySelector(".sv-lb-prev").addEventListener("click", function () { show(cur - 1); });
  lb.querySelector(".sv-lb-next").addEventListener("click", function () { show(cur + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb || e.target === stage) close(); });
  lb.addEventListener("keydown", function (e) {
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(cur - 1);
    else if (e.key === "ArrowRight") show(cur + 1);
  });

  /* ---------- Gallery arrows ---------- */
  var gal = document.getElementById("sv-gallery");
  document.querySelectorAll("[data-gal]").forEach(function (b) {
    b.addEventListener("click", function () {
      gal.scrollBy({ left: (+b.getAttribute("data-gal")) * gal.clientWidth * 0.8, behavior: reduceMotion ? "auto" : "smooth" });
    });
  });
  gal.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") gal.scrollBy({ left: gal.clientWidth * 0.8, behavior: "smooth" });
    if (e.key === "ArrowLeft") gal.scrollBy({ left: -gal.clientWidth * 0.8, behavior: "smooth" });
  });

  /* ---------- Order form ---------- */
  var form = document.getElementById("sv-form");
  if (!form) return;
  var totalEl = document.getElementById("sv-total");
  var err = document.getElementById("sv-qty-err");
  var giftBox = document.getElementById("sv-gift");
  var addrWrap = document.getElementById("sv-addr-wrap");
  var addr = form.querySelector("[name='Delivery address']");
  var next = form.querySelector("[name=_next]");
  if (next) next.value = new URL("thanks.html", location.href).href;

  function jar() { return form.querySelector("[name=Jar]:checked"); }
  function qtys() {
    return Array.prototype.map.call(form.querySelectorAll(".sv-qty"), function (q) {
      var inp = q.querySelector("input");
      return { item: q.getAttribute("data-item"), n: Math.max(0, Math.min(50, parseInt(inp.value, 10) || 0)) };
    });
  }
  function update() {
    var j = jar(), p = j ? +j.getAttribute("data-price") : 0, jars = 0, lines = [];
    qtys().forEach(function (q) { jars += q.n; if (q.n) lines.push(q.n + " × " + q.item); });
    totalEl.textContent = rupees(p * jars);
    form.querySelector("[name=Order]").value = lines.length ? lines.join(", ") + ", " + (j ? j.value : "") : "";
    form.querySelector("[name='Laddoos total']").value = rupees(p * jars) + " plus shipping at actuals";
    if (jars) err.hidden = true;
    return jars;
  }
  function setGift(on) {
    giftBox.hidden = !on;
    ["Gift to – name", "Gift to – address", "Gift to – phone"].forEach(function (n) { form.querySelector("[name='" + n + "']").required = on; });
    addrWrap.hidden = on; addr.required = !on;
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
  document.querySelectorAll("[data-pick]").forEach(function (a) {
    a.addEventListener("click", function () {
      var q = form.querySelector(".sv-qty[data-item='" + a.getAttribute("data-pick") + "'] input");
      if (q && (+q.value || 0) < 1) q.value = 1;
      update();
    });
  });
  document.querySelectorAll("[data-gift]").forEach(function (a) {
    a.addEventListener("click", function () {
      form.querySelector("[name='Who is it for'][value='A gift for someone']").checked = true; setGift(true);
    });
  });
  form.addEventListener("submit", function (e) {
    if (!update()) { e.preventDefault(); err.hidden = false; err.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    if (!form.checkValidity()) { e.preventDefault(); form.reportValidity(); }
  });

  // Send the filled-in order as a WhatsApp message
  document.getElementById("sv-wa-order").addEventListener("click", function () {
    if (!update()) { err.hidden = false; err.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    var v = function (n) { var el = form.querySelector("[name='" + n + "']"); return el ? el.value.trim() : ""; };
    var gift = form.querySelector("[name='Who is it for']:checked").value !== "For me";
    var msg = ["Hi The Subtle Savour! I'd like to order:", form.querySelector("[name=Order]").value,
      "Laddoos total: " + totalEl.textContent + " plus shipping"];
    if (v("Name")) msg.push("Name: " + v("Name"));
    if (v("Country")) msg.push("Country: " + v("Country"));
    if (gift) {
      msg.push("It's a gift for: " + (v("Gift to – name") || "(name)") + (v("Gift to – address") ? ", " + v("Gift to – address") : ""));
      if (v("Gift note")) msg.push("Gift note: " + v("Gift note"));
    } else if (v("Delivery address")) msg.push("Deliver to: " + v("Delivery address"));
    if (v("Note")) msg.push("Note: " + v("Note"));
    window.open(waLink(msg.join("\n")), "_blank", "noopener");
  });

  update();
})();
