import * as migration_20260616_145815_initial from './20260616_145815_initial';
import * as migration_20260715_132502_add_submissions from './20260715_132502_add_submissions';
import * as migration_20261005_070600_add_submission_antispam from './20261005_070600_add_submission_antispam';

export const migrations = [
  {
    up: migration_20260616_145815_initial.up,
    down: migration_20260616_145815_initial.down,
    name: '20260616_145815_initial',
  },
  {
    up: migration_20260715_132502_add_submissions.up,
    down: migration_20260715_132502_add_submissions.down,
    name: '20260715_132502_add_submissions',
  },
  {
    up: migration_20261005_070600_add_submission_antispam.up,
    down: migration_20261005_070600_add_submission_antispam.down,
    name: '20261005_070600_add_submission_antispam'
  },
];
