/* CG Huong Quiz Hub — anonymous topic reporting.
   See GOOGLE-SHEET-SETUP.md for how to get this URL.
   While it is empty (""), nothing is ever sent. */

const ENDPOINT = "";

/* ------------------------------------------------------------------
   Everything below is machinery — you should not need to edit it.

   Sent : quiz folder name, subject, topic, correct, total
   Never sent : names, IDs, device info, individual answers

   How it works: your quizzes already print a per-topic breakdown on
   their results screen. This reads those numbers rather than trying to
   recompute them, then refuses to send unless the parts add up to the
   total score the quiz itself displayed. If anything fails to
   reconcile it sends the plain score, or nothing at all.
------------------------------------------------------------------ */
(function () {
  if (!ENDPOINT) return;                        // collection switched off
  if (!location.protocol.startsWith("http")) return;

  var CFG = window.QZ_TOPICS;
  if (!CFG) return;

  var SENT = false;
  var TOUCHED = false;      // has the student actually interacted?

  function norm(s) {
    return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  function smallEls() {
    var all = document.body ? document.body.querySelectorAll("*") : [];
    var out = [];
    for (var i = 0; i < all.length; i++) if (all[i].children.length <= 4) out.push(all[i]);
    return out;
  }

  /* The quiz's own final score.

     A fraction on its own is ambiguous — "40 / 40" might be a progress counter.
     So we only accept a fraction when a percentage sits beside it (same element
     or its parent) AND that percentage equals the fraction. Progress counters
     never satisfy that, which is what makes this safe. */
  function finalScore(els) {
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      var t = (el.textContent || "").replace(/\s+/g, " ");
      if (!t || t.length > 200) continue;

      var f = t.match(/(\d{1,3})\s*(?:\/|out of|out-of|daripada|drpd)\s*(\d{1,3})/i);
      if (!f) continue;
      var got = +f[1], total = +f[2];
      if (total < 3 || got > total) continue;

      var scopes = [t];
      if (el.parentElement) {
        var pt = (el.parentElement.textContent || "").replace(/\s+/g, " ");
        if (pt.length <= 400) scopes.push(pt);
      }

      var want = Math.round(got / total * 100);
      for (var s = 0; s < scopes.length; s++) {
        var re = /(\d{1,3}(?:\.\d+)?)\s*%/g, m;
        while ((m = re.exec(scopes[s])) !== null) {
          if (Math.abs(Math.round(parseFloat(m[1])) - want) <= 1) {
            return { got: got, total: total };
          }
        }
      }
    }
    return null;
  }

  /* the per-topic rows the quiz prints, e.g. "2.1 Pressure in Liquids  3 / 10" */
  function breakdown(els) {
    var topics = CFG.topics || [];
    if (!topics.length) return null;
    var rows = [];

    for (var i = 0; i < topics.length; i++) {
      var label = norm(topics[i]).slice(0, 40);
      if (label.length < 4) return null;
      var best = null;

      for (var j = 0; j < els.length; j++) {
        var raw = els[j].textContent || "";
        if (raw.length > 260) continue;
        // some quizzes put the topic name in title="" and only show a symbol
        var hay = norm(raw + " " + (els[j].getAttribute("title") || "") +
                            " " + (els[j].getAttribute("aria-label") || ""));
        if (hay.indexOf(label) === -1) continue;
        var m = raw.match(/(\d{1,3})\s*(?:\/|out of|daripada)\s*(\d{1,3})/i);
        if (!m) continue;
        if (+m[1] > +m[2]) continue;
        if (!best || raw.length < best.len) best = { c: +m[1], t: +m[2], len: raw.length };
      }
      if (!best) return null;                   // a topic is missing — do not guess
      rows.push({ quiz: CFG.id, subject: CFG.subject, topic: topics[i],
                  correct: best.c, total: best.t });
    }
    return rows;
  }

  function gather() {
    if (!TOUCHED) return null;                  // never report an untouched quiz
    var els = smallEls();
    var score = finalScore(els);
    if (!score) return null;                    // quiz not finished, or no clear score

    var rows = breakdown(els);
    if (rows) {
      var c = 0, t = 0;
      rows.forEach(function (r) { c += r.correct; t += r.total; });
      // only trust the breakdown if it reconciles exactly with the score shown
      if (c === score.got && t === score.total) return rows;
    }

    return [{ quiz: CFG.id, subject: CFG.subject, topic: "(whole quiz)",
              correct: score.got, total: score.total }];
  }

  function send() {
    if (SENT) return;
    var rows = gather();
    if (!rows || !rows.length) return;
    SENT = true;
    window.QZ_SENT = rows;
    try {
      // text/plain + no-cors avoids the preflight Apps Script cannot answer
      fetch(ENDPOINT, {
        method: "POST", mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ rows: rows })
      }).catch(function () {});
    } catch (e) {}
  }

  var timer;
  function ping() { clearTimeout(timer); timer = setTimeout(send, 800); }

  document.addEventListener("click", function () { TOUCHED = true; }, true);
  document.addEventListener("change", function () { TOUCHED = true; }, true);
  document.addEventListener("click", ping, true);
  if (window.MutationObserver) {
    new MutationObserver(ping).observe(document.documentElement,
      { childList: true, subtree: true, characterData: true });
  }
  window.addEventListener("beforeunload", send);
  document.addEventListener("visibilitychange", function () { if (document.hidden) send(); });
})();
