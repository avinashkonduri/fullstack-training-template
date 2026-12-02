import pool from '../config/db.js';
import { hashPassword } from '../utils/password.util.js';

// Register a new user
export const registerUser = async (userData) => {

  const { fullName, email, password } = userData;

  const normalizedEmail = email.trim().toLowerCase();

  // 1. Hash password
  const passwordHash = await hashPassword(password);

  // 2. Get a dedicated database connection
  const client = await pool.connect();

  try {

    // 3. Start transaction
    await client.query('BEGIN');

    // 4. Check if email already exists
    const existingUser = await client.query(
      `SELECT id
       FROM users
       WHERE LOWER(email) = $1`,
      [normalizedEmail]
    );

    if (existingUser.rows.length > 0) {
      const error = new Error('Email already registered');
      error.status = 409;
      throw error;
    }

    // 5. Insert user
    const userResult = await client.query(
      `INSERT INTO users
       (full_name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING
         id,
         full_name AS "fullName",
         email,
         is_active AS "isActive",
         created_at AS "createdAt"`,
      [
        fullName.trim(),
        normalizedEmail,
        passwordHash
      ]
    );

    const newUser = userResult.rows[0];

    // 6. Find default USER role
    const roleResult = await client.query(
      `SELECT id, name
       FROM roles
       WHERE name = $1`,
      ['USER']
    );

    if (roleResult.rows.length === 0) {
      throw new Error('Default USER role not configured');
    }

    const role = roleResult.rows[0];

    // 7. Assign role to user
    await client.query(
      `INSERT INTO user_roles
       (user_id, role_id)
       VALUES ($1, $2)`,
      [newUser.id, role.id]
    );

    // 8. Save all changes
    await client.query('COMMIT');

    // 9. Return safe user details
    return {
      ...newUser,
      roles: [role.name]
    };

  } catch (error) {

    // Undo all database changes
    await client.query('ROLLBACK');

    throw error;

  } finally {

    // Return connection to pool
    client.release();

  }
};