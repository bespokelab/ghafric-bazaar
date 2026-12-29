(function () {
  "use strict";

  var cards = document.querySelectorAll(".cards .card");
  if (!cards.length) return;

  var css = "" +
    ".pv-open{cursor:pointer}" +
    ".card__art.pv-open:focus-visible{outline:3px solid #1f3a6e;outline-offset:2px}" +
    ".pv-overlay{position:fixed;inset:0;z-index:9999;display:none;align-items:center;justify-content:center;padding:1rem;background:rgba(10,18,36,.72)}" +
    ".pv-overlay.pv-on{display:flex}" +
    ".pv-panel{position:relative;width:100%;max-width:26rem;max-height:92vh;overflow:auto;background:#fff;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.35)}" +
    ".pv-close{position:absolute;top:.6rem;inset-inline-end:.6rem;width:2.5rem;height:2.5rem;border:0;border-radius:50%;background:rgba(255,255,255,.92);color:#12203a;font-size:1.6rem;line-height:1;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.2)}" +
    ".pv-art{background:#f4f1ec;display:flex;align-items:center;justify-content:center}" +
    ".pv-art img{display:block;width:100%;max-height:52vh;object-fit:contain}" +
    ".pv-body{padding:1.1rem 1.25rem 1.3rem}" +
    ".pv-body h3{margin:0 0 .5rem;font-size:1.35rem;line-height:1.25}" +
    ".pv-label{margin:0 0 .8rem;line-height:1.5}" +
    ".pv-price{margin:0 0 1rem;font-size:1.7rem;font-weight:700}" +
    ".pv-price span{font-size:1rem;font-weight:600}";

  var style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);

  var overlay = document.createElement("div");
  overlay.className = "pv-overlay";
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.innerHTML = "" +
    '<div class="pv-panel">' +
    '<button type="button" class="pv-close" aria-label="Close">\u00d7</button>' +
    '<div class="pv-art"><img alt="" src=""></div>' +
    '<div class="pv-body">' +
    '<h3 class="pv-title"></h3>' +
    '<p class="pv-label"></p>' +
    '<p class="pv-price"></p>' +
    '<button type="button" class="btn btn--primary btn--block pv-add"></button>' +
    "</div></div>";
  document.body.appendChild(overlay);

  var panel = overlay.querySelector(".pv-panel");
  var closeBtn = overlay.querySelector(".pv-close");
  var img = overlay.querySelector(".pv-art img");
  var title = overlay.querySelector(".pv-title");
  var label = overlay.querySelector(".pv-label");
  var price = overlay.querySelector(".pv-price");
  var addBtn = overlay.querySelector(".pv-add");
  var current = null;
  var lastFocus = null;

  function text(el) {
    return el ? el.textContent.replace(/\s+/g, " ").trim() : "";
  }

  function open(card) {
    var cardImg = card.querySelector(".card__art img");
    var src = cardImg ? (cardImg.currentSrc || cardImg.getAttribute("src") || cardImg.getAttribute("data-src") || "") : "";
    var heading = card.querySelector("h3");
    var original = card.querySelector(".add-to-cart, .btn--restock");
    current = original;
    lastFocus = document.activeElement;

    img.src = src;
    img.alt = cardImg ? (cardImg.getAttribute("alt") || text(heading)) : text(heading);
    title.textContent = text(heading);
    label.textContent = text(card.querySelector(".card__label"));
    price.innerHTML = card.querySelector(".card__price") ? card.querySelector(".card__price").innerHTML : "";

    if (original) {
      addBtn.textContent = text(original);
      addBtn.disabled = original.disabled;
      addBtn.hidden = false;
    } else {
      addBtn.hidden = true;
    }

    overlay.classList.add("pv-on");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function close() {
    overlay.classList.remove("pv-on");
    document.body.style.overflow = "";
    current = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  closeBtn.addEventListener("click", close);

  overlay.addEventListener("click", function (event) {
    if (!panel.contains(event.target)) close();
  });

  addBtn.addEventListener("click", function () {
    if (!current || current.disabled) return;
    current.click();
    addBtn.textContent = text(current);
  });

  document.addEventListener("keydown", function (event) {
    if (!overlay.classList.contains("pv-on")) return;
    if (event.key === "Escape") {
      close();
      return;
    }
    if (event.key === "Tab") {
      var focusable = [closeBtn];
      if (!addBtn.hidden && !addBtn.disabled) focusable.push(addBtn);
      var first = focusable[0];
      var last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  cards.forEach(function (card) {
    var art = card.querySelector(".card__art");
    var heading = card.querySelector("h3");
    if (art) {
      art.classList.add("pv-open");
      art.setAttribute("tabindex", "0");
      art.setAttribute("role", "button");
      art.setAttribute("aria-label", text(heading));
      art.addEventListener("click", function () { open(card); });
      art.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open(card);
        }
      });
    }
    if (heading) {
      heading.classList.add("pv-open");
      heading.addEventListener("click", function () { open(card); });
    }
  });
})();