/* v54 accessibility: tab state for screen readers, focus handling for pop-ups */
(function () {
  try {
    var tabs = document.getElementById("tabs");
    if (tabs) {
      var sync = function () {
        [].forEach.call(tabs.querySelectorAll("button[data-v]"), function (b) {
          if (b.classList.contains("on")) b.setAttribute("aria-current", "page");
          else b.removeAttribute("aria-current");
        });
      };
      sync();
      new MutationObserver(sync).observe(tabs, {
        attributes: true,
        subtree: true,
        attributeFilter: ["class"],
      });
    }
    ["termModal", "leadModal"].forEach(function (id) {
      var m = document.getElementById(id);
      if (!m) return;
      var opener = null;
      new MutationObserver(function () {
        var open = m.classList.contains("on");
        if (open && !m._open) {
          m._open = true;
          opener = document.activeElement;
          var f = m.querySelector("input:not([type=hidden]),textarea,select,button");
          if (f)
            setTimeout(function () {
              try {
                f.focus();
              } catch (e) {}
            }, 30);
        } else if (!open && m._open) {
          m._open = false;
          if (opener && opener.focus && document.contains(opener))
            try {
              opener.focus();
            } catch (e) {}
        }
      }).observe(m, { attributes: true, attributeFilter: ["class"] });
      m.addEventListener("keydown", function (e) {
        if (e.key !== "Tab" || !m.classList.contains("on")) return;
        var els = [].filter.call(
          m.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])'),
          function (x) {
            return !x.disabled && x.offsetParent !== null;
          },
        );
        if (!els.length) return;
        var first = els[0],
          last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      });
    });
  } catch (e) {}
})();
