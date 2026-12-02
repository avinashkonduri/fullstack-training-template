import pool from '../config/db.js';

// Common SELECT query
const userSelectQuery = `
  SELECT
    u.id,
    u.full_name AS "fullName",
    u.email,
    u.is_active AS "isActive",
    u.created_at AS "createdAt",

    COALESCE(
      ARRAY_AGG(r.name ORDER BY r.name)
      FILTER (WHERE r.id IS NOT NULL),
      ARRAY[]::VARCHAR[]
    ) AS roles

  FROM users u

  LEFT JOIN user_roles ur
    ON u.id = ur.user_id

  LEFT JOIN roles r
    ON ur.role_id = r.id
`;

// GET all users
export const getAllUsers = async () => {

  const result = await pool.query(`
    ${userSelectQuery}

    GROUP BY u.id

    ORDER BY u.id DESC
  `);

  return result.rows;
};

// GET user by ID
export const getUserById = async (id) => {

  const result = await pool.query(
    `
      ${userSelectQuery}

      WHERE u.id = $1

      GROUP BY u.id
    `,
    [id]
  );

  return result.rows[0] || null;
};