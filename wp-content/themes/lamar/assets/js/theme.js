/* Lamar Transport – Theme-JS: nur das mobile Menü (wie v2/assets/js/main.js).
   Der Menü-Button und das Klappmenü werden aus der Hauptnavigation erzeugt,
   damit die Links nur an einer Stelle (Template-Teil „Kopfbereich") gepflegt werden. */
(function () {
  var header = document.querySelector(".site-header");
  var nav = header && header.querySelector(".nav");
  var inner = header && header.querySelector(".site-header__inner");
  if (!nav || !inner) return;

  var links = nav.querySelectorAll("a[href]");
  if (!links.length) return;

  var menu = document.createElement("nav");
  menu.className = "mobile-nav";
  menu.id = "mobile-nav";
  menu.setAttribute("aria-label", "Mobile Navigation");
  menu.hidden = true;
  var ul = document.createElement("ul");
  ul.className = "container";
  Array.prototype.forEach.call(links, function (a) {
    var li = document.createElement("li");
    var link = document.createElement("a");
    link.href = a.getAttribute("href");
    link.textContent = a.textContent.trim();
    if (a.getAttribute("aria-current")) link.setAttribute("aria-current", a.getAttribute("aria-current"));
    li.appendChild(link);
    ul.appendChild(li);
  });
  menu.appendChild(ul);
  header.appendChild(menu);

  var btn = document.createElement("button");
  btn.type = "button";
  btn.className = "nav-toggle";
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", "mobile-nav");
  btn.setAttribute("aria-label", "Menü öffnen");
  inner.appendChild(btn);

  function setOpen(open) {
    btn.setAttribute("aria-expanded", String(open));
    btn.setAttribute("aria-label", open ? "Menü schließen" : "Menü öffnen");
    menu.hidden = !open;
  }

  btn.addEventListener("click", function () {
    setOpen(btn.getAttribute("aria-expanded") !== "true");
  });
  menu.addEventListener("click", function (e) {
    if (e.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      btn.focus();
    }
  });
})();
