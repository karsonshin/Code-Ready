/* Checks every SQL lab question: its reference solution must pass its own grader, and an empty answer must fail.
   Run:  node tools/check_sqllab.js   (needs vendor/sqljs/sql-asm.js) */
global.window = global; global.OR = { esc: String, store: {}, plural: (n, a) => n + ' ' + a };
global.document = { baseURI: 'file:///' };
require('../data/cs/sql.js'); require('../data/cs/sql-lab-data.js'); require('../js/views/sql-lab.js');
const init = require('../vendor/sqljs/sql-asm.js');
init().then(SQL => {
  let bad = 0;
  OR.sqlLab.exercises.forEach(e => {
    const ok = OR.sqlLab.grade(SQL, e, e.solution), no = OR.sqlLab.grade(SQL, e, 'SELECT 1;');
    if (!ok.ok) { bad++; console.log('FAIL solution', e.id, ok.msg); }
    if (no.ok) { bad++; console.log('FAIL trivial passes', e.id); }
  });
  console.log(OR.sqlLab.exercises.length + ' questions, ' + bad + ' problems'); process.exit(bad ? 1 : 0);
});
