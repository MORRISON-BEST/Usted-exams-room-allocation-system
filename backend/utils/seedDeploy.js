// backend/utils/seedDeploy.js
// Run once: node utils/seedDeploy.js
// Creates the deploy invigilator account
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const bcrypt = require('bcrypt');
const db     = require('../config/db');

(async () => {
  try {
    const password  = 'deploy';
    const hash      = await bcrypt.hash(password, 12);

    await db.execute(`
      INSERT INTO users (name, username, password_hash, role)
      VALUES ('Deploy User', 'deploy', ?, 'invigilator')
      ON DUPLICATE KEY UPDATE password_hash = VALUES(password_hash)
    `, [hash]);

    console.log('✅  Deploy user seeded');
    console.log('   Username : deploy');
    console.log('   Password : deploy');
    console.log('   Role     : invigilator');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
})();
