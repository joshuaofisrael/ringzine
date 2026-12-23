(function () {
  var page = document.querySelector(".championships-page");
  if (!page) return;

  var sinceInput = document.getElementById("champ-since");
  var applyBtn = page.querySelector("[data-champ-apply]");
  var resetBtn = page.querySelector("[data-champ-reset]");
  var status = page.querySelector("[data-champ-status]");
  var dated = page.querySelectorAll("[data-event-date]");

  function todayIso() {
    return new Date().toISOString().slice(0, 10);
  }

  function displayDate(iso) {
    var parts = String(iso || "").split("-");
    if (parts.length !== 3) return iso;
    var date = new Date(Date.UTC(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2])));
    if (isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: "UTC",
    }).format(date);
  }

  function daysBetween(startIso, endIso) {
    var start = Date.parse(startIso + "T00:00:00Z");
    var end = Date.parse(endIso + "T00:00:00Z");
    if (!isFinite(start) || !isFinite(end) || end < start) return 0;
    return Math.round((end - start) / 86400000);
  }

  function refreshDurations() {
    var today = todayIso();
    page.querySelectorAll("[data-reign-start]").forEach(function (node) {
      node.textContent = String(daysBetween(node.getAttribute("data-reign-start"), today));
    });
  }

  function setHidden(node, hide) {
    if (hide) node.setAttribute("hidden", "");
    else node.removeAttribute("hidden");
  }

  function listHasVisibleItem(list) {
    return Array.prototype.some.call(list.children, function (item) {
      return !item.hasAttribute("hidden");
    });
  }

  function syncEmptyGroups() {
    page.querySelectorAll(".champ-event-list").forEach(function (list) {
      var empty = !listHasVisibleItem(list);
      setHidden(list, empty);
      var heading = list.previousElementSibling;
      if (heading && heading.tagName === "H3") setHidden(heading, empty);
    });
    var changeGrid = page.querySelector(".champ-change-grid");
    if (changeGrid) setHidden(changeGrid, !listHasVisibleItem(changeGrid));
  }

  function applyFilter(since) {
    var shown = 0;
    dated.forEach(function (node) {
      var date = node.getAttribute("data-event-date") || "";
      var hide = Boolean(since) && date < since;
      setHidden(node, hide);
      if (!hide) shown += 1;
    });
    syncEmptyGroups();
    if (!status) return;
    if (!since) {
      status.textContent = "Showing every dated event on this page.";
      return;
    }
    var label = displayDate(since);
    status.textContent =
      shown === 1
        ? "Showing 1 dated event on or after " + label + "."
        : "Showing " + shown + " dated events on or after " + label + ".";
  }

  function readSinceFromUrl() {
    var params = new URLSearchParams(window.location.search);
    var since = params.get("since") || "";
    return /^\d{4}-\d{2}-\d{2}$/.test(since) ? since : "";
  }

  function writeSinceToUrl(since) {
    var url = new URL(window.location.href);
    if (since) url.searchParams.set("since", since);
    else url.searchParams.delete("since");
    window.history.replaceState({}, "", url.pathname + url.search + url.hash);
  }

  refreshDurations();

  var initial = readSinceFromUrl();
  if (sinceInput && initial) {
    sinceInput.value = initial;
    applyFilter(initial);
  }

  if (applyBtn && sinceInput) {
    applyBtn.addEventListener("click", function () {
      var since = sinceInput.value;
      applyFilter(since);
      writeSinceToUrl(since);
    });
  }

  if (resetBtn && sinceInput) {
    resetBtn.addEventListener("click", function () {
      sinceInput.value = "";
      applyFilter("");
      writeSinceToUrl("");
    });
  }

  page.querySelectorAll("[data-share-card]").forEach(function (button) {
    button.addEventListener("click", function () {
      var id = button.getAttribute("data-share-card");
      var text = button.getAttribute("data-share-text") || "";
      var url = window.location.origin + "/championships/#" + id;
      var payload = { title: "RingZine title change", text: text, url: url };
      if (navigator.share) {
        navigator.share(payload).catch(function () {});
        return;
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(
          function () {
            button.textContent = "Copied";
            window.setTimeout(function () {
              button.textContent = "Share this change";
            }, 2000);
          },
          function () {
            window.prompt("Copy this title change", text);
          },
        );
        return;
      }
      window.prompt("Copy this title change", text);
    });
  });
})();
