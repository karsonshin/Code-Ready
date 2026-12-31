// Checks the cloud sync merge. Run: node tools/check_sync.js
const assert = require('assert');
global.window = { OR: { docs: {}, on() {}, emit() {}, store: {} } };
global.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
global.document = { addEventListener() {} };
global.addEventListener = () => {};
global.setInterval = global.setTimeout = () => 0;
require('../js/sync.js');
const merge = window.OR.sync.merge;

const base = { settings: { theme: 'light', weeklyHours: 12 }, activity: { d: { min: 10 } }, lessons: { x: { done: true } }, stories: [{ id: 1, t: 'old' }, { id: 2 }], brainrot: { liked: ['p'], xp: 5 }, problems: {}, history: [] };
const copy = () => JSON.parse(JSON.stringify(base));
const a = copy(), b = copy();
a.activity.d.min = 15; a.lessons.y = { done: true }; a.stories = [{ id: 1, t: 'old' }]; a.problems[1] = { status: 'solved', updated: 1 };
b.activity.d.min = 30; delete b.lessons.x; b.stories[0].t = 'new'; b.brainrot = { liked: [], xp: 9 }; b.settings.weeklyHours = 6; b.problems[1] = { status: 'clean', updated: 2 };

const m = merge(base, a, b, true);
assert.strictEqual(m.activity.d.min, 35, 'study time from both devices adds up');
assert.deepStrictEqual(m.lessons, { y: { done: true } }, 'un-finishing and finishing lessons both survive');
assert.deepStrictEqual(m.stories, [{ id: 1, t: 'new' }], 'a delete and an edit both survive');
assert.deepStrictEqual(m.brainrot, { liked: [], xp: 9 }, 'an unlike stays unliked');
assert.strictEqual(m.settings.weeklyHours, 6, 'the only side that changed a setting wins, even when older');
assert.strictEqual(m.problems[1].status, 'clean', 'the newer problem record is kept whole');

const first = merge(null, a, b, false);
assert.strictEqual(first.activity.d.min, 30, 'first connect never adds counts twice');
assert.deepStrictEqual(Object.keys(first.lessons).sort(), ['x', 'y'], 'first connect deletes nothing');
assert.strictEqual(first.stories.length, 2);
console.log('sync merge ok');
