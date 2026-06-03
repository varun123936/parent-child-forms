const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getPool } = require('../config/database');
const { sendFailure, sendSuccess } = require('../utils/api-response');
const { getJwtSecret } = require('../middlewares/auth.middleware');

function sanitizeString(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim();
}

function normalizeRole(role) {
  const normalized = String(role || '').toLowerCase();
  if (normalized === 'admin' || normalized === 'agent') {
    return normalized;
  }
  return '';
}

function safeIdentifier(identifier, fallback) {
  const candidate = (identifier || fallback || '').trim();
  const isSafe = /^[A-Za-z_][A-Za-z0-9_]*$/.test(candidate);
  return isSafe ? candidate : fallback;
}

function getAuthTableConfig() {
  return {
    table: safeIdentifier(process.env.AUTH_USERS_TABLE, 'app_users'),
    idColumn: safeIdentifier(process.env.AUTH_ID_COLUMN, 'user_id'),
    nameColumn: safeIdentifier(process.env.AUTH_NAME_COLUMN, 'full_name'),
    emailColumn: safeIdentifier(process.env.AUTH_EMAIL_COLUMN, 'email'),
    passwordColumn: safeIdentifier(process.env.AUTH_PASSWORD_COLUMN, 'password'),
    roleColumn: safeIdentifier(process.env.AUTH_ROLE_COLUMN, 'role'),
    activeColumn: safeIdentifier(process.env.AUTH_ACTIVE_COLUMN, 'is_active')
  };
}

async function comparePassword(inputPassword, storedPassword) {
  const input = sanitizeString(inputPassword);
  const stored = sanitizeString(storedPassword);
  if (!input || !stored) {
    return false;
  }

  const bcryptPattern = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;
  if (bcryptPattern.test(stored)) {
    return bcrypt.compare(input, stored);
  }

  return input === stored;
}

async function login(req, res, next) {
  try {
    const email = sanitizeString(req.body && req.body.email).toLowerCase();
    const password = sanitizeString(req.body && req.body.password);

    if (!email || !password) {
      return sendFailure(res, 400, 'Validation failed', ['email and password are required']);
    }

    const authConfig = getAuthTableConfig();
    const pool = getPool();

    const query = `
      SELECT
        \`${authConfig.idColumn}\` AS id,
        \`${authConfig.nameColumn}\` AS name,
        \`${authConfig.emailColumn}\` AS email,
        \`${authConfig.passwordColumn}\` AS password,
        \`${authConfig.roleColumn}\` AS role
      FROM \`${authConfig.table}\`
      WHERE LOWER(\`${authConfig.emailColumn}\`) = LOWER(?)
        AND \`${authConfig.activeColumn}\` = 1
      LIMIT 1
    `;

    const [rows] = await pool.query(query, [email]);
    if (!rows.length) {
      return sendFailure(res, 401, 'Invalid email or password');
    }

    const dbUser = rows[0];
    const isValidPassword = await comparePassword(password, dbUser.password);
    if (!isValidPassword) {
      return sendFailure(res, 401, 'Invalid email or password');
    }

    const role = normalizeRole(dbUser.role);
    if (!role) {
      return sendFailure(res, 403, 'User role is not allowed in this application');
    }

    const user = {
      id: Number(dbUser.id),
      name: dbUser.name,
      email: dbUser.email,
      role
    };

    const token = jwt.sign(
      {
        sub: user.id,
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      getJwtSecret(),
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    return sendSuccess(res, { user, token }, 'Login successful');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  login
};
