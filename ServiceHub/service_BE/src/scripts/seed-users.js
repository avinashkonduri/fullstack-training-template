import pool from '../config/db.js';

import {
  hashPassword
} from '../utils/password.util.js';

const users = [
  {
    fullName: 'ServiceHub Administrator',
    email: 'admin@servicehub.com',
    password: process.env.SEED_ADMIN_PASSWORD,
    role: 'ADMIN'
  },
  {
    fullName: 'Support Engineer',
    email: 'support@servicehub.com',
    password: process.env.SEED_SUPPORT_PASSWORD,
    role: 'SUPPORT_TEAM'
  },
  {
    fullName: 'ServiceHub Employee',
    email: 'user@servicehub.com',
    password: process.env.SEED_USER_PASSWORD,
    role: 'USER'
  }
];

const seedUsers = async () => {

  for (const user of users) {

    if (
      !user.password ||
      user.password.length < 15 ||
      Buffer.byteLength(user.password, 'utf8') > 72
    ) {
      throw new Error(
        `Configure a valid seed password for ${user.email}`
      );
    }
  }

  const client = await pool.connect();

  try {

    await client.query('BEGIN');

    for (const user of users) {

      // Check existing user
      const existingUser = await client.query(
        `SELECT id FROM users
         WHERE LOWER(email) = $1`,
        [user.email]
      );

      if (existingUser.rows.length > 0) {

        console.log(`Skipped existing user: ${user.email}`);

        continue;
      }

      // Hash password
      const passwordHash = await hashPassword(
        user.password
      );

      // Insert user
      const userResult = await client.query(
        `INSERT INTO users
         (full_name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id`,
        [
          user.fullName,
          user.email,
          passwordHash
        ]
      );

      const userId = userResult.rows[0].id;

      // Get role
      const roleResult = await client.query(
        `SELECT id FROM roles WHERE name = $1`,
        [user.role]
      );

      if (roleResult.rows.length === 0) {
        throw new Error(`Role not found: ${user.role}`);
      }

      const roleId = roleResult.rows[0].id;

      // Assign role
      await client.query(
        `INSERT INTO user_roles
         (user_id, role_id)
         VALUES ($1, $2)`,
        [userId, roleId]
      );

      console.log(`Prepared: ${user.email} - ${user.role}`);

    }

    await client.query('COMMIT');

    console.log('User seeding completed successfully');

  } catch (error) {

    await client.query('ROLLBACK');

    throw error;

  } finally {

    client.release();

  }
};

try {

  await seedUsers();

} catch (error) {

  console.error('Seeding failed:', error.message);

  process.exitCode = 1;

} finally {

  await pool.end();

}