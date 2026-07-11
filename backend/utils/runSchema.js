const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

(async () => {
  try {
    const sqlPath = path.join(__dirname, '..', '..', 'database', 'schema.sql');
    let sql = fs.readFileSync(sqlPath, 'utf8');

    // Remove any CREATE DATABASE / USE directives in the schema and
    // force the configured DB name so tables are created in the expected DB.
    sql = sql.replace(/CREATE DATABASE IF NOT EXISTS[\s\S]*?;\s*/gi, '');
    sql = sql.replace(/USE\s+[`"']?\w+[`"']?;?/gi, `USE \`${process.env.DB_NAME}\`;`);
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      multipleStatements: true,
    });

    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    await conn.changeUser({ database: process.env.DB_NAME });
    await conn.query(sql);
    console.log('✅  Schema applied to', process.env.DB_NAME);
    await conn.end();
    process.exit(0);
  } catch (err) {
    console.error('Schema error:', err.message);
    process.exit(1);
  }
})();
