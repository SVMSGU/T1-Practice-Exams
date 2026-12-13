RETRY_JS = r'''
function retryList() { return missed(); }
function retryScreen() {
  var list = S.retry.list, pos = S.retry.pos, i = list[pos], q = QS[i], a = S.retry.ans[i];
  var h = '<section class="sheet"><div class="qhead"><span class="qnum">Retry ' + (pos + 1) + ' of ' + list.length + ' &middot; Question ' + (i + 1) + '</span><span class="meta">Missed questions only, no timer</span></div>' +
    '<p class="stem">' + esc(q.stem) + '</p>';
  q.options.forEach(function (o, j) { h += '<button type="button" class="opt' + (a === j ? " sel" : "") + '" data-ropt="' + j + '" aria-pressed="' + (a === j) + '"><span class="let">' + LET[j] + '</span><span class="txt">' + esc(o) + '</span></button>'; });
  h += '<div class="navrow"><button type="button" id="rtprev"' + (pos === 0 ? " disabled" : "") + '>Previous</button>' +
    (pos < list.length - 1 ? '<button type="button" class="primary" id="rtnext">Next</button>' : '<button type="button" class="teal" id="rtdone">Score my retry</button>') + '</div></section>';
  app.innerHTML = h;
  Array.prototype.forEach.call(document.querySelectorAll("[data-ropt]"), function (b) { b.onclick = function () { S.retry.ans[i] = +b.getAttribute("data-ropt"); save(); render(); }; });
  document.getElementById("rtprev").onclick = function () { S.retry.pos--; render(); toTop(); };
  var n = document.getElementById("rtnext"); if (n) n.onclick = function () { S.retry.pos++; render(); toTop(); };
  var d = document.getElementById("rtdone"); if (d) d.onclick = function () {
    var fixed = 0; S.retry.list.forEach(function (k) { if (S.retry.ans[k] === QS[k].correct) fixed++; });
    S.retry.fixed = fixed; S.retry.done = true; S.screen = "results"; save(); gc(CFG.id + "-retry-done"); render(); toTop(); };
}
'''

def patch(s):
    # state + persistence
    s = s.replace('missedOnly: false, submitted: false };', 'missedOnly: false, submitted: false, retry: null };', 1)
    s = s.replace('cur: S.cur, submitted: S.submitted });', 'cur: S.cur, submitted: S.submitted, retry: S.retry });', 1)
    s = s.replace('S.cur = saved.cur || 0; S.submitted = !!saved.submitted;', 'S.cur = saved.cur || 0; S.submitted = !!saved.submitted; S.retry = saved.retry || null;', 1)
    s = s.replace('S.left = TOTAL_SECONDS; S.cur = 0; S.submitted = false; S.screen = "exam";', 'S.left = TOTAL_SECONDS; S.cur = 0; S.submitted = false; S.retry = null; S.screen = "exam";', 1)
    # results: improved line
    old = "'<p class=\"meta\">Time used: ' + fmt(used) + ' of ' + CFG.minutes + ':00.</p>';"
    assert old in s
    s = s.replace(old, old[:-1] + " +\n    (S.retry && S.retry.done ? '<p><b>After retrying your missed questions: ' + (R.total + S.retry.fixed) + ' / ' + R.n + ' (' + pctOf(R.total + S.retry.fixed, R.n) + '%).</b> Your first-try score above is the one that shows where to study.</p>' : '');", 1)
    old = "'<div class=\"navrow\"><button type=\"button\" id=\"again\">Start a new attempt</button><span>"
    assert old in s
    s = s.replace(old, "(R.total < R.n ? '<div class=\"navrow\"><span></span><button type=\"button\" class=\"teal\" id=\"retryBtn\">' + (S.retry && S.retry.done ? 'Retry missed questions again' : 'Retry missed questions') + '</button></div>' : '') +\n    " + old, 1)
    old = '  document.getElementById("revAll").onclick'
    s = s.replace(old, '  var rb = document.getElementById("retryBtn"); if (rb) rb.onclick = function () { S.retry = { list: missed(), pos: 0, ans: {}, done: false, fixed: 0 }; S.screen = "retry"; save(); gc(CFG.id + "-retry-start"); render(); toTop(); };\n' + old, 1)
    s = s.replace('if (confirm("Clear this attempt and start over?")) { S.screen = "start"; S.submitted = false;', 'if (confirm("Clear this attempt and start over?")) { S.screen = "start"; S.submitted = false; S.retry = null;', 1)
    s = s.replace('  else if (S.screen === "results") resultsScreen();', '  else if (S.screen === "results") resultsScreen();\n  else if (S.screen === "retry") retryScreen();', 1)
    s = s.replace('function render() {', RETRY_JS + 'function render() {', 1)
    for k in ['retry: null };', 'retry: S.retry });', 'S.retry = saved.retry', 'retryScreen();', 'retryBtn']:
        assert k in s, k
    return s
