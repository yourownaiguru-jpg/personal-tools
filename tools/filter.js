(function () {
  var q = document.getElementById('q'), none = document.getElementById('none');
  if (!q) return;
  var groups = Array.prototype.slice.call(document.querySelectorAll('.group'));
  function run() {
    var s = q.value.trim().toLowerCase(), any = false;
    groups.forEach(function (g) {
      var shown = 0;
      Array.prototype.forEach.call(g.querySelectorAll('.card'), function (c) {
        var hit = !s || c.textContent.toLowerCase().indexOf(s) !== -1;
        c.hidden = !hit; if (hit) shown++;
      });
      g.hidden = shown === 0; if (shown) any = true;
      var n = g.querySelector('.count'); if (n && !s) n.textContent = g.querySelectorAll('.card').length;
    });
    none.hidden = any;
  }
  q.addEventListener('input', run);
})();
