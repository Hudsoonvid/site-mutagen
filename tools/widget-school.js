// Ladera Vista Junior High School of the Arts (LVA), 2026-27. Added by the build to any widget that uses LVA.
// Times: ladera.fullertonsd.org/about-us/bell-schedule. Days: the school calendar and the district's 2026-27 pupil calendar. Checked 2026-12-31.
var LVA = (function () {
  var BELLS = { // class blocks, then the middle of the day for group A and group B, then the rest
    regular: { am: 'Period 1 8:30-9:22|Period 2 9:26-10:15|Break 10:15-10:25|Period 3 10:29-11:18|Period 4 11:22-12:11', A: 'Lunch 12:11-12:46|Period 5 12:50-1:39', B: 'Period 5 12:15-1:04|Lunch 1:04-1:39', pm: 'Period 6 1:43-2:32|Period 7 2:36-3:25' },
    wednesday: { am: 'Advisory 8:30-8:57|Intervention 9:01-9:55|Break 9:55-10:05|Period 1 10:09-10:36|Period 2 10:40-11:07|Period 3 11:11-11:38|Period 4 11:42-12:09', A: 'Lunch 12:09-12:44|Period 5 12:48-1:23', B: 'Period 5 12:13-12:48|Lunch 12:48-1:23', pm: 'Period 6 1:27-1:54|Period 7 1:58-2:25' },
    minimum: { am: 'Period 1 8:30-8:54|Period 2 8:58-9:22|Period 3 9:26-9:50|Period 4 9:54-10:18', A: 'Break 10:18-10:34|Period 5 10:38-11:02', B: 'Period 5 10:22-10:46|Break 10:46-11:02', pm: 'Period 6 11:06-11:30|Period 7 11:34-11:58' }
  };
  var FIRST = '2026-08-10', LAST = '2027-05-28';
  var MINIMUM = ['2026-12-17', '2027-02-04', '2027-02-05', '2027-03-12', '2027-05-28'];
  var OFF = [['2026-09-07', '', 'Labor Day'], ['2026-09-23', '', 'Parent conference day'], ['2026-11-02', '', 'Staff day'], ['2026-11-11', '', 'Veterans Day'], ['2026-11-23', '2026-11-27', 'Thanksgiving break'], ['2026-12-18', '2027-01-04', 'Winter break'], ['2027-01-18', '', 'Martin Luther King Jr. Day'], ['2027-02-08', '', 'Lincoln Day'], ['2027-02-15', '', 'Presidents Day'], ['2027-03-15', '2027-03-19', 'Spring break'], ['2027-03-26', '', 'No school today']];

  function two(n) { return (n < 10 ? '0' : '') + n; }
  function key(d) { return d.getFullYear() + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
  function minutes(t) { var p = t.split(':'), h = +p[0]; return (h < 7 ? h + 12 : h) * 60 + +p[1]; }
  function read(list) {
    return list.split('|').map(function (s) {
      var m = s.match(/^(.+) ([\d:]+)-([\d:]+)$/);
      return { name: m[1], kind: m[1] === 'Lunch' ? 'lunch' : m[1] === 'Break' ? 'break' : 'class', from: minutes(m[2]), to: minutes(m[3]) };
    });
  }
  // Right now in school time, whatever the device is set to.
  function clock() { return new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles' })); }
  // What kind of day it is: { kind: 'regular' | 'wednesday' | 'minimum' | 'off', why: 'Winter break' (only when off) }
  function day(d) {
    d = d || clock(); var k = key(d), w = d.getDay(), i;
    if (k > LAST) return { kind: 'off', why: 'Summer break' };
    if (k < FIRST) return { kind: 'off', why: 'Before the school year' };
    for (i = 0; i < OFF.length; i++) if (k >= OFF[i][0] && k <= (OFF[i][1] || OFF[i][0])) return { kind: 'off', why: OFF[i][2] };
    if (w === 0 || w === 6) return { kind: 'off', why: 'Weekend' };
    return { kind: MINIMUM.indexOf(k) >= 0 ? 'minimum' : w === 3 ? 'wednesday' : 'regular', why: '' };
  }
  // The day's blocks in order: [{ name, kind: 'class' | 'lunch' | 'break', from, to }], times in minutes after midnight. group: 'A' or 'B' lunch.
  function blocks(d, group) {
    var b = BELLS[day(d).kind]; return b ? read(b.am).concat(read(group === 'B' ? b.B : b.A), read(b.pm)) : [];
  }
  function at(d, min) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, min); }
  // The next day with school after d, or null if the school year is over.
  function nextDay(d) {
    for (var i = 1; i < 120; i++) { var n = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i); if (day(n).kind !== 'off') return n; if (key(n) > LAST) return null; }
    return null;
  }
  // Everything a countdown needs. current: the block going on, or null. next: the next block today, or null.
  // out: Date school lets out today, or null if it has or there is none. back: Date of the next first bell, or null.
  function status(d, group) {
    d = d || clock(); var list = blocks(d, group), t = (d - at(d, 0)) / 60000, cur = null, nx = null, i;
    for (i = 0; i < list.length; i++) { if (t >= list[i].from && t < list[i].to) cur = list[i]; if (!nx && t < list[i].from) nx = list[i]; }
    var end = list.length ? list[list.length - 1].to : 0, back = null, n;
    if (list.length && t < list[0].from) back = at(d, list[0].from);
    else if ((n = nextDay(d))) back = at(n, blocks(n, group)[0].from);
    return { day: day(d), blocks: list, minute: t, current: cur, next: nx, out: list.length && t < end ? at(d, end) : null, back: back };
  }
  function time(min) { var h = Math.floor(min / 60) % 12 || 12; return h + ':' + two(Math.round(min) % 60); }
  return { name: 'Ladera Vista Junior High School of the Arts', clock: clock, day: day, blocks: blocks, status: status, at: at, time: time };
})();
