// Bakes Make 24's puzzle bank: every set of four numbers from 1 to 13 that
// can make 24 with + - x /, graded into five levels.
//
// A one-off, like the map tools: run it, paste the printed BANK literal
// over the one in games/make-24/make-24.html. Nothing runs it at play time.
//
//   node tools/make-24-bank.js
//
// Grading. Every way of making 24 is found and given a cost: each step
// costs something by its operation, and a step that lands on a fraction or
// a negative number costs a lot more. A puzzle's cost is its cheapest way,
// lowered a little when there are many ways (more ways in = easier to
// stumble on one). Then:
//   1  + and - only, nothing above 10
//   2  one x, the rest + and -, nothing above 10
//   3  x and + - in general, or 11-13
//   4  needs a / that comes out whole, or two x
//   5  needs a fraction or a negative on the way, or / with 11-13

'use strict';

function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
function R(n, d) { if (d < 0) { n = -n; d = -d; } var g = gcd(n, d) || 1; return { n: n / g, d: d / g }; }

// Each item: value plus the features of how it was made.
function solve(nums) {
  var found = [];
  function rec(items) {
    if (items.length === 1) {
      var v = items[0];
      if (v.n === 24 && v.d === 1) { found.push(v); }
      return;
    }
    for (var i = 0; i < items.length; i++) {
      for (var j = 0; j < items.length; j++) {
        if (i === j) { continue; }
        var a = items[i], b = items[j];
        var rest = items.filter(function (_, k) { return k !== i && k !== j; });
        var outs = [];
        if (i < j) {
          outs.push(['+', R(a.n * b.d + b.n * a.d, a.d * b.d)]);
          outs.push(['*', R(a.n * b.n, a.d * b.d)]);
        }
        outs.push(['-', R(a.n * b.d - b.n * a.d, a.d * b.d)]);
        if (b.n !== 0) { outs.push(['/', R(a.n * b.d, a.d * b.n)]); }
        outs.forEach(function (o) {
          var v = o[1], op = o[0];
          var f = {
            n: v.n, d: v.d,
            plus: a.plus + b.plus + (op === '+' ? 1 : 0),
            minus: a.minus + b.minus + (op === '-' ? 1 : 0),
            times: a.times + b.times + (op === '*' ? 1 : 0),
            div: a.div + b.div + (op === '/' ? 1 : 0),
            frac: a.frac + b.frac + (v.d !== 1 ? 1 : 0),
            neg: a.neg + b.neg + (v.n < 0 ? 1 : 0),
            zero: a.zero + b.zero + (v.n === 0 ? 1 : 0),
            big: Math.max(a.big, b.big, Math.abs(v.n / v.d))
          };
          rec(rest.concat([f]));
        });
      }
    }
  }
  rec(nums.map(function (x) {
    return { n: x, d: 1, plus: 0, minus: 0, times: 0, div: 0, frac: 0, neg: 0, zero: 0, big: x };
  }));
  return found;
}

function cost(s) {
  return s.plus * 1 + s.minus * 1.5 + s.times * 3 + s.div * 6
    + s.frac * 30 + s.neg * 12 + s.zero * 4 + (s.big > 50 ? 3 : 0);
}

var CH = '0123456789ABCD';
var levels = [[], [], [], [], []];
var total = 0, sets = 0;

for (var a = 1; a <= 13; a++) {
  for (var b = a; b <= 13; b++) {
    for (var c = b; c <= 13; c++) {
      for (var d = c; d <= 13; d++) {
        sets++;
        var sols = solve([a, b, c, d]);
        if (!sols.length) { continue; }
        total++;
        var best = null, bc = Infinity;
        sols.forEach(function (s) { var k = cost(s); if (k < bc) { bc = k; best = s; } });
        var big = d > 10;
        var lv;
        if (best.frac || best.neg || (best.div && big)) { lv = 5; }
        else if (best.div || best.times >= 2) { lv = 4; }
        else if (best.times === 1 && !big && !best.zero) { lv = 2; }
        else if (best.times === 0 && !big && !best.zero) { lv = 1; }
        else { lv = 3; }
        // Many ways in, and the puzzle is nudged one level easier, but
        // never out of 5 (fractions stay fractions) or into 1.
        var ways = sols.length;
        if (lv === 4 && ways >= 40 && !big) { lv = 3; }
        if (lv === 3 && ways >= 60 && !big) { lv = 2; }
        levels[lv - 1].push(CH[a] + CH[b] + CH[c] + CH[d]);
      }
    }
  }
}

console.error('sets ' + sets + ', solvable ' + total + ', per level ' +
  levels.map(function (l) { return l.length; }).join(' / '));
console.log('var BANK = [\n' + levels.map(function (l) {
  var lines = [];
  for (var i = 0; i < l.length; i += 18) { lines.push(l.slice(i, i + 18).join(' ')); }
  return "  '" + lines.join(' \' +\n  \'') + "'";
}).join(',\n') + '\n];');
