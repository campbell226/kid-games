// Sunbeam Sett room checker. Reads the beam engine and the rooms straight out
// of the game page, tries every arrangement of every room's pieces, and says
// whether each room is fair. Nothing to build; run it after editing a room:
//
//   node tools/sunbeam-check.js            every room, with pictures
//   node tools/sunbeam-check.js h2         one room by its =id
//   node tools/sunbeam-check.js "" q       every room, one line each
//
// A room is fair when: it has at least one solution, the arrangement drawn
// in the rooms block is one of them, the start is not, and nobody is awake
// (or in bloom) before the first tap. A flagged room prints a suggested
// start: the arrangement with nobody awake that is furthest from any answer.
//
// Pictures: start on the left, solved on the right. Letters on tunnel cells
// are the light passing (r g b, y m c, w for white); * is a sleeper or bud
// that is happy, ? one that has the wrong light.
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');

var page = fs.readFileSync(path.join(__dirname, '..', 'games', 'sunbeam-sett', 'sunbeam-sett.html'), 'utf8');
var scripts = page.split('<script').slice(1).map(function (s) { return s.slice(s.indexOf('>') + 1, s.indexOf('</script>')); });
var simSrc = scripts.filter(function (s) { return s.indexOf('root.SunSim =') >= 0; })[0];
var roomsSrc = page.slice(page.indexOf('<script id="rooms" type="text/plain">') + 37);
roomsSrc = roomsSrc.slice(0, roomsSrc.indexOf('</script>'));
var box = { window: {} };
box.globalThis = box.window;
vm.runInNewContext(simSrc, box);
var S = box.window.SunSim || box.SunSim;

var only = process.argv[2];
var rooms = S.parse(roomsSrc);
var LET = ' rgybmcw';
var problems = 0;

function picture(room, st) {
  var res = S.run(room, st), lit = {};
  res.segs.forEach(function (s) { var k = s.c + ',' + s.r; lit[k] = (lit[k] || 0) | s.m; });
  var out = [];
  for (var r = 0; r < room.h; r++) {
    var line = '';
    for (var c = 0; c < room.w; c++) {
      var cell = S.at(room, c, r), ch = room.rows[r][c], m = lit[c + ',' + r] || 0;
      if (cell.tap) { ch = cell.k === 'm' ? (st[cell.ti] ? '\\' : '/') : cell.k === 's' ? (st[cell.ti] ? 'S' : 's') : (st[cell.ti] ? 'P' : 'p'); }
      if (cell.k === '.' && m) { ch = LET[m]; }
      if (cell.k === 'T') { ch = res.got[cell.gi] === cell.col ? '*' : (res.got[cell.gi] ? '?' : ch); }
      line += ch + ' ';
    }
    out.push(line);
  }
  return out;
}

rooms.forEach(function (room, idx) {
  if (only && room.id !== only) { return; }
  var sols = S.solve(room);
  var startRes = S.run(room, room.start);
  var best = Infinity;
  sols.forEach(function (s) { best = Math.min(best, S.distance(s, room.start)); });
  var flag = [];
  if (!S.run(room, room.solved).solved) { flag.push('DRAWN NOT SOLVED'); }
  if (startRes.solved) { flag.push('START SOLVED'); }
  var awake = room.targets.filter(function (t, i) { return startRes.got[i] === t.col; }).length;
  if (awake) { flag.push(awake + ' awake at start'); }
  if (!sols.length) { flag.push('NO SOLUTION'); }
  if (room.who.length !== room.targets.filter(function (t) { return t.ch === 'W'; }).length) { flag.push('WHO COUNT'); }
  var sugg = '';
  if (flag.length) {
    problems++;
    var bestS = null, bestD = -1, n = room.taps.length;
    for (var b = 0; b < (1 << n); b++) {
      var st = [];
      for (var j = 0; j < n; j++) { st.push((b >> j) & 1); }
      var rr = S.run(room, st);
      if (room.targets.some(function (t, i) { return rr.got[i] === t.col; })) { continue; }
      var d = Infinity;
      sols.forEach(function (x) { d = Math.min(d, S.distance(x, st)); });
      if (d > bestD) { bestD = d; bestS = st.join(''); }
    }
    sugg = '  suggest start ' + bestS + ' (' + bestD + ' taps)';
  }
  console.log('#' + (idx + 1) + ' ' + room.id + '  ' + room.w + 'x' + room.h + '  pieces ' + room.taps.length +
    '  solutions ' + sols.length + '  taps ' + best + (flag.length ? '  <<< ' + flag.join(', ') + sugg : ''));
  if (process.argv[3] !== 'q') {
    var a = picture(room, room.start), z = picture(room, room.solved);
    for (var i = 0; i < a.length; i++) { console.log('   ' + a[i] + '    ' + z[i]); }
  }
});
console.log(problems ? problems + ' problem rooms' : 'all rooms fine', '(' + rooms.length + ' rooms)');
process.exitCode = problems ? 1 : 0;
