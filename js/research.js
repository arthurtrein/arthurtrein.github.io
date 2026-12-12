window.addEventListener("load", function () {
  if (document.fonts && document.fonts.load) {
    document.fonts.load('300 1em "Libre Franklin"');
    document.fonts.load('italic 300 1em "Libre Franklin"');
  }
});

function buildEntry(entry) {
  var h2 = entry.querySelector("h2");
  if (!h2) return;

  // Zenodo-style label row: date, status, type
  var labels = document.createElement("div");
  labels.className = "entry-labels";
  [["data-year", "label-date"], ["data-status", "label-status"], ["data-type", "label-type"]]
    .forEach(function (pair) {
      var value = h2.getAttribute(pair[0]);
      if (!value) return;
      var label = document.createElement("span");
      label.className = "entry-label " + pair[1];
      label.textContent = value;
      labels.appendChild(label);
    });
  if (labels.children.length) entry.insertBefore(labels, h2);

  // Abstract shown as a clamped preview above the links
  var abstract = entry.querySelector(":scope > div.collapse");
  var links = entry.querySelector(":scope > .pub-links");
  if (abstract && links) {
    entry.insertBefore(abstract, links);
    var button = links.querySelector('button[data-bs-toggle="collapse"]');
    if (button) {
      var icon = document.createElement("i");
      icon.setAttribute("aria-hidden", "true");
      button.className = "abstract-toggle";
      var text = document.createElement("span");
      button.replaceChildren(text, icon);

      // Chevron points down to expand, up to collapse
      var setExpanded = function (expanded) {
        icon.className = "bi bi-chevron-" + (expanded ? "up" : "down");
        text.textContent = expanded ? "Show less" : "Read more";
      };
      setExpanded(false);
      abstract.addEventListener("show.bs.collapse", function () { setExpanded(true); });
      abstract.addEventListener("hide.bs.collapse", function () { setExpanded(false); });
    }
  }

  // BibTeX record, toggled by a button at the end of the links row
  var bib = entry.querySelector(":scope > .bib-entry");
  if (bib && links) {
    var bibButton = document.createElement("button");
    bib.id = "bib-" + entry.id;
    bibButton.type = "button";
    bibButton.className = "btn btn-outline-secondary btn-sm bib-toggle";
    bibButton.textContent = ".bib";
    bibButton.setAttribute("aria-label", "Show BibTeX (.bib) entry");
    bibButton.setAttribute("aria-controls", bib.id);
    bibButton.setAttribute("aria-expanded", "false");
    bibButton.addEventListener("click", function () {
      var open = bib.classList.toggle("show");
      bibButton.setAttribute("aria-expanded", String(open));
    });
    var row = links.querySelector("p") || links;
    row.insertBefore(bibButton, row.querySelector(".abstract-toggle"));
    links.after(bib);

    // Column where field values start, so wrapped lines align with them
    var field = bib.textContent.match(/^ +\w+ *= \{/m);
    if (field) bib.style.setProperty("--bib-indent", field[0].length + "ch");
  }
}

document.addEventListener("DOMContentLoaded", function () {
  var nav = document.querySelector(".research-nav");
  var list = document.querySelector(".research-list");
  if (!nav || !list) return;

  var title = document.createElement("div");
  title.className = "nav-title";
  title.textContent = "Type";
  nav.appendChild(title);

  var groups = Array.prototype.map.call(
    list.querySelectorAll("section.level1"),
    function (section) {
      var entries = section.querySelectorAll("section.level2");

      entries.forEach(buildEntry);

      var link = document.createElement("a");
      link.className = "nav-item";
      link.href = "#" + section.id;
      link.appendChild(document.createTextNode(
        section.querySelector("h1").textContent.trim()));
      var count = document.createElement("span");
      count.className = "nav-count";
      count.textContent = " (" + entries.length + ")";
      link.appendChild(count);
      nav.appendChild(link);

      return { section: section, link: link };
    });

  function highlight() {
    var current = groups[0];
    groups.forEach(function (group) {
      if (group.section.getBoundingClientRect().top <= 120) current = group;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = groups[groups.length - 1];
    }
    groups.forEach(function (group) {
      var on = group === current;
      group.link.classList.toggle("active", on);
      if (on) group.link.setAttribute("aria-current", "true");
      else group.link.removeAttribute("aria-current");
    });
  }

  function measureHeader() {
    var header = document.getElementById("quarto-header");
    if (header) {
      document.documentElement.style.setProperty(
        "--header-height", header.offsetHeight + "px");
    }
  }

  measureHeader();
  window.addEventListener("resize", measureHeader);

  if (!groups.length) return;
  window.addEventListener("scroll", highlight, { passive: true });
  window.addEventListener("resize", highlight);
  highlight();
});
