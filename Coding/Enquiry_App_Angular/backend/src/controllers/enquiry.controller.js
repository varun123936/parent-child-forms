const { getPool } = require('../config/database');
const { sendFailure, sendSuccess } = require('../utils/api-response');

const ENQUIRY_SELECT_SQL = `
  SELECT
    e.enquiry_id AS enquiryId,
    e.enquiry_id AS id,
    e.enquiry_ref AS enquiryRef,
    e.title AS title,
    e.customer_name AS customerName,
    e.email AS email,
    e.phone AS phone,
    e.message AS message,
    e.category_id AS categoryId,
    c.category_name AS categoryName,
    e.status_id AS statusId,
    s.status_name AS statusName,
    e.created_at AS createdOn,
    e.created_at AS createdAt,
    e.updated_at AS updatedOn
  FROM enquiries e
  INNER JOIN enquiry_categories c ON c.category_id = e.category_id
  INNER JOIN enquiry_statuses s ON s.status_id = e.status_id
`;

function toPositiveInteger(value) {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

function sanitizeString(value) {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim();
}

function createEnquiryRef() {
  const timestamp = Date.now();
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `ENQ-${timestamp}-${randomPart}`;
}

function validateEnquiryPayload(payload) {
  const title = sanitizeString(payload.title);
  const customerName = sanitizeString(payload.customerName);
  const email = sanitizeString(payload.email);
  const phone = sanitizeString(payload.phone);
  const message = sanitizeString(payload.message);
  const categoryId = toPositiveInteger(payload.categoryId);
  const statusId = toPositiveInteger(payload.statusId);

  const errors = [];
  if (!title) errors.push('title is required');
  if (!customerName) errors.push('customerName is required');
  if (!email) errors.push('email is required');
  if (!phone) errors.push('phone is required');
  if (!message) errors.push('message is required');
  if (!categoryId) errors.push('valid categoryId is required');
  if (!statusId) errors.push('valid statusId is required');

  return {
    errors,
    value: {
      title,
      customerName,
      email,
      phone,
      message,
      categoryId,
      statusId
    }
  };
}

function validateNamePayload(payload, key) {
  const name = sanitizeString(payload[key]);
  const description = sanitizeString(payload.description);
  const errors = [];
  if (!name) {
    errors.push(`${key} is required`);
  }

  return {
    errors,
    value: { name, description }
  };
}

async function getEnquiries(req, res, next) {
  try {
    const pool = getPool();
    const [rows] = await pool.query(`${ENQUIRY_SELECT_SQL} ORDER BY e.created_at DESC`);
    return sendSuccess(res, rows, 'Enquiries retrieved');
  } catch (error) {
    return next(error);
  }
}

async function getEnquiryById(req, res, next) {
  try {
    const enquiryId = toPositiveInteger(req.params.id);
    if (!enquiryId) {
      return sendFailure(res, 400, 'Invalid enquiry id');
    }

    const pool = getPool();
    const [rows] = await pool.query(`${ENQUIRY_SELECT_SQL} WHERE e.enquiry_id = ? LIMIT 1`, [enquiryId]);
    if (!rows.length) {
      return sendFailure(res, 404, 'Enquiry not found');
    }

    return sendSuccess(res, rows[0], 'Enquiry retrieved');
  } catch (error) {
    return next(error);
  }
}

async function filterEnquiries(req, res, next) {
  try {
    const { searchText, categoryId, statusId, fromDate, toDate } = req.body || {};
    const filters = [];
    const params = [];

    const search = sanitizeString(searchText);
    if (search) {
      const keyword = `%${search}%`;
      filters.push('(e.title LIKE ? OR e.customer_name LIKE ? OR e.email LIKE ? OR e.phone LIKE ? OR e.message LIKE ?)');
      params.push(keyword, keyword, keyword, keyword, keyword);
    }

    const safeCategoryId = toPositiveInteger(categoryId);
    if (safeCategoryId) {
      filters.push('e.category_id = ?');
      params.push(safeCategoryId);
    }

    const safeStatusId = toPositiveInteger(statusId);
    if (safeStatusId) {
      filters.push('e.status_id = ?');
      params.push(safeStatusId);
    }

    const safeFromDate = sanitizeString(fromDate);
    if (safeFromDate) {
      filters.push('DATE(e.created_at) >= DATE(?)');
      params.push(safeFromDate);
    }

    const safeToDate = sanitizeString(toDate);
    if (safeToDate) {
      filters.push('DATE(e.created_at) <= DATE(?)');
      params.push(safeToDate);
    }

    const whereClause = filters.length ? ` WHERE ${filters.join(' AND ')}` : '';
    const query = `${ENQUIRY_SELECT_SQL}${whereClause} ORDER BY e.created_at DESC`;

    const pool = getPool();
    const [rows] = await pool.query(query, params);
    return sendSuccess(res, rows, 'Filtered enquiries retrieved');
  } catch (error) {
    return next(error);
  }
}

async function createEnquiry(req, res, next) {
  try {
    const validation = validateEnquiryPayload(req.body || {});
    if (validation.errors.length) {
      return sendFailure(res, 400, 'Validation failed', validation.errors);
    }

    const pool = getPool();
    const enquiryRef = createEnquiryRef();

    const [result] = await pool.query(
      `
        INSERT INTO enquiries (
          enquiry_ref, title, customer_name, email, phone, message, category_id, status_id
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        enquiryRef,
        validation.value.title,
        validation.value.customerName,
        validation.value.email,
        validation.value.phone,
        validation.value.message,
        validation.value.categoryId,
        validation.value.statusId
      ]
    );

    const [rows] = await pool.query(`${ENQUIRY_SELECT_SQL} WHERE e.enquiry_id = ? LIMIT 1`, [result.insertId]);
    return sendSuccess(res, rows[0] || null, 'Enquiry created', 201);
  } catch (error) {
    return next(error);
  }
}

async function updateEnquiry(req, res, next) {
  try {
    const enquiryId = toPositiveInteger(req.params.id);
    if (!enquiryId) {
      return sendFailure(res, 400, 'Invalid enquiry id');
    }

    const validation = validateEnquiryPayload(req.body || {});
    if (validation.errors.length) {
      return sendFailure(res, 400, 'Validation failed', validation.errors);
    }

    const pool = getPool();
    const [result] = await pool.query(
      `
        UPDATE enquiries
        SET
          title = ?,
          customer_name = ?,
          email = ?,
          phone = ?,
          message = ?,
          category_id = ?,
          status_id = ?
        WHERE enquiry_id = ?
      `,
      [
        validation.value.title,
        validation.value.customerName,
        validation.value.email,
        validation.value.phone,
        validation.value.message,
        validation.value.categoryId,
        validation.value.statusId,
        enquiryId
      ]
    );

    if (!result.affectedRows) {
      return sendFailure(res, 404, 'Enquiry not found');
    }

    const [rows] = await pool.query(`${ENQUIRY_SELECT_SQL} WHERE e.enquiry_id = ? LIMIT 1`, [enquiryId]);
    return sendSuccess(res, rows[0] || null, 'Enquiry updated');
  } catch (error) {
    return next(error);
  }
}

async function deleteEnquiry(req, res, next) {
  try {
    const enquiryId = toPositiveInteger(req.params.id);
    if (!enquiryId) {
      return sendFailure(res, 400, 'Invalid enquiry id');
    }

    const pool = getPool();
    const [result] = await pool.query('DELETE FROM enquiries WHERE enquiry_id = ?', [enquiryId]);
    if (!result.affectedRows) {
      return sendFailure(res, 404, 'Enquiry not found');
    }

    return sendSuccess(res, null, 'Enquiry deleted');
  } catch (error) {
    return next(error);
  }
}

async function getCategories(req, res, next) {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `
        SELECT
          category_id AS categoryId,
          category_id AS id,
          category_name AS categoryName,
          description,
          is_active AS isActive,
          created_at AS createdOn
        FROM enquiry_categories
        ORDER BY category_name ASC
      `
    );

    return sendSuccess(res, rows, 'Categories retrieved');
  } catch (error) {
    return next(error);
  }
}

async function createCategory(req, res, next) {
  try {
    const validation = validateNamePayload(req.body || {}, 'categoryName');
    if (validation.errors.length) {
      return sendFailure(res, 400, 'Validation failed', validation.errors);
    }

    const pool = getPool();
    const [result] = await pool.query(
      'INSERT INTO enquiry_categories (category_name, description) VALUES (?, ?)',
      [validation.value.name, validation.value.description || null]
    );

    const [rows] = await pool.query(
      `
        SELECT
          category_id AS categoryId,
          category_id AS id,
          category_name AS categoryName,
          description,
          is_active AS isActive,
          created_at AS createdOn
        FROM enquiry_categories
        WHERE category_id = ?
        LIMIT 1
      `,
      [result.insertId]
    );

    return sendSuccess(res, rows[0] || null, 'Category created', 201);
  } catch (error) {
    return next(error);
  }
}

async function updateCategory(req, res, next) {
  try {
    const categoryId = toPositiveInteger(req.params.id);
    if (!categoryId) {
      return sendFailure(res, 400, 'Invalid category id');
    }

    const validation = validateNamePayload(req.body || {}, 'categoryName');
    if (validation.errors.length) {
      return sendFailure(res, 400, 'Validation failed', validation.errors);
    }

    const pool = getPool();
    const [result] = await pool.query(
      `
        UPDATE enquiry_categories
        SET category_name = ?, description = ?
        WHERE category_id = ?
      `,
      [validation.value.name, validation.value.description || null, categoryId]
    );

    if (!result.affectedRows) {
      return sendFailure(res, 404, 'Category not found');
    }

    const [rows] = await pool.query(
      `
        SELECT
          category_id AS categoryId,
          category_id AS id,
          category_name AS categoryName,
          description,
          is_active AS isActive,
          created_at AS createdOn
        FROM enquiry_categories
        WHERE category_id = ?
        LIMIT 1
      `,
      [categoryId]
    );

    return sendSuccess(res, rows[0] || null, 'Category updated');
  } catch (error) {
    return next(error);
  }
}

async function deleteCategory(req, res, next) {
  try {
    const categoryId = toPositiveInteger(req.params.id);
    if (!categoryId) {
      return sendFailure(res, 400, 'Invalid category id');
    }

    const pool = getPool();
    const [result] = await pool.query('DELETE FROM enquiry_categories WHERE category_id = ?', [categoryId]);
    if (!result.affectedRows) {
      return sendFailure(res, 404, 'Category not found');
    }

    return sendSuccess(res, null, 'Category deleted');
  } catch (error) {
    return next(error);
  }
}

async function getStatuses(req, res, next) {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `
        SELECT
          status_id AS statusId,
          status_id AS id,
          status_name AS statusName,
          description,
          is_active AS isActive,
          created_at AS createdOn
        FROM enquiry_statuses
        ORDER BY status_name ASC
      `
    );

    return sendSuccess(res, rows, 'Statuses retrieved');
  } catch (error) {
    return next(error);
  }
}

async function createStatus(req, res, next) {
  try {
    const validation = validateNamePayload(req.body || {}, 'statusName');
    if (validation.errors.length) {
      return sendFailure(res, 400, 'Validation failed', validation.errors);
    }

    const pool = getPool();
    const [result] = await pool.query(
      'INSERT INTO enquiry_statuses (status_name, description) VALUES (?, ?)',
      [validation.value.name, validation.value.description || null]
    );

    const [rows] = await pool.query(
      `
        SELECT
          status_id AS statusId,
          status_id AS id,
          status_name AS statusName,
          description,
          is_active AS isActive,
          created_at AS createdOn
        FROM enquiry_statuses
        WHERE status_id = ?
        LIMIT 1
      `,
      [result.insertId]
    );

    return sendSuccess(res, rows[0] || null, 'Status created', 201);
  } catch (error) {
    return next(error);
  }
}

async function updateStatus(req, res, next) {
  try {
    const statusId = toPositiveInteger(req.params.id);
    if (!statusId) {
      return sendFailure(res, 400, 'Invalid status id');
    }

    const validation = validateNamePayload(req.body || {}, 'statusName');
    if (validation.errors.length) {
      return sendFailure(res, 400, 'Validation failed', validation.errors);
    }

    const pool = getPool();
    const [result] = await pool.query(
      `
        UPDATE enquiry_statuses
        SET status_name = ?, description = ?
        WHERE status_id = ?
      `,
      [validation.value.name, validation.value.description || null, statusId]
    );

    if (!result.affectedRows) {
      return sendFailure(res, 404, 'Status not found');
    }

    const [rows] = await pool.query(
      `
        SELECT
          status_id AS statusId,
          status_id AS id,
          status_name AS statusName,
          description,
          is_active AS isActive,
          created_at AS createdOn
        FROM enquiry_statuses
        WHERE status_id = ?
        LIMIT 1
      `,
      [statusId]
    );

    return sendSuccess(res, rows[0] || null, 'Status updated');
  } catch (error) {
    return next(error);
  }
}

async function deleteStatus(req, res, next) {
  try {
    const statusId = toPositiveInteger(req.params.id);
    if (!statusId) {
      return sendFailure(res, 400, 'Invalid status id');
    }

    const pool = getPool();
    const [result] = await pool.query('DELETE FROM enquiry_statuses WHERE status_id = ?', [statusId]);
    if (!result.affectedRows) {
      return sendFailure(res, 404, 'Status not found');
    }

    return sendSuccess(res, null, 'Status deleted');
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  filterEnquiries,
  getEnquiries,
  getEnquiryById,
  createEnquiry,
  updateEnquiry,
  deleteEnquiry,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getStatuses,
  createStatus,
  updateStatus,
  deleteStatus
};
