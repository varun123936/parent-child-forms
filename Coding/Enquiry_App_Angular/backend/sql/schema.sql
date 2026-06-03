CREATE TABLE IF NOT EXISTS enquiry_categories (
  category_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  category_name VARCHAR(120) NOT NULL,
  description VARCHAR(255) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (category_id),
  UNIQUE KEY uq_enquiry_categories_name (category_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS enquiry_statuses (
  status_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  status_name VARCHAR(120) NOT NULL,
  description VARCHAR(255) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (status_id),
  UNIQUE KEY uq_enquiry_statuses_name (status_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS enquiries (
  enquiry_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  enquiry_ref VARCHAR(40) NOT NULL,
  title VARCHAR(120) NOT NULL,
  customer_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(25) NOT NULL,
  message TEXT NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  status_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (enquiry_id),
  UNIQUE KEY uq_enquiries_ref (enquiry_ref),
  KEY idx_enquiries_category_id (category_id),
  KEY idx_enquiries_status_id (status_id),
  KEY idx_enquiries_created_at (created_at),
  CONSTRAINT fk_enquiries_category_id
    FOREIGN KEY (category_id) REFERENCES enquiry_categories (category_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT,
  CONSTRAINT fk_enquiries_status_id
    FOREIGN KEY (status_id) REFERENCES enquiry_statuses (status_id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO enquiry_categories (category_name, description, is_active)
VALUES
  ('General', 'General customer enquiry', 1),
  ('Technical Support', 'Product and technical help', 1),
  ('Billing', 'Billing and payment related enquiry', 1),
  ('Sales', 'Pre-sales and pricing enquiries', 1)
ON DUPLICATE KEY UPDATE
  description = VALUES(description),
  is_active = VALUES(is_active),
  updated_at = CURRENT_TIMESTAMP;

INSERT INTO enquiry_statuses (status_name, description, is_active)
VALUES
  ('Open', 'Newly created enquiry', 1),
  ('In Progress', 'Enquiry currently being handled', 1),
  ('Pending Customer', 'Waiting for customer response', 1),
  ('Closed', 'Enquiry resolved and closed', 1)
ON DUPLICATE KEY UPDATE
  description = VALUES(description),
  is_active = VALUES(is_active),
  updated_at = CURRENT_TIMESTAMP;

INSERT INTO enquiries (
  enquiry_ref,
  title,
  customer_name,
  email,
  phone,
  message,
  category_id,
  status_id
)
SELECT
  seed.enquiry_ref,
  seed.title,
  seed.customer_name,
  seed.email,
  seed.phone,
  seed.message,
  cat.category_id,
  st.status_id
FROM (
  SELECT
    'ENQ-1001' AS enquiry_ref,
    'Need product information' AS title,
    'Alice Johnson' AS customer_name,
    'alice.johnson@example.com' AS email,
    '+1-555-0101' AS phone,
    'Please share complete product brochure and onboarding details.' AS message,
    'General' AS category_name,
    'Open' AS status_name
  UNION ALL
  SELECT
    'ENQ-1002',
    'Unable to login to dashboard',
    'Robert Martin',
    'robert.martin@example.com',
    '+1-555-0102',
    'Login attempts fail after password reset. Need immediate support.',
    'Technical Support',
    'In Progress'
  UNION ALL
  SELECT
    'ENQ-1003',
    'Invoice mismatch for last payment',
    'Sophia Lee',
    'sophia.lee@example.com',
    '+1-555-0103',
    'Invoice amount does not match approved quote. Please review.',
    'Billing',
    'Pending Customer'
  UNION ALL
  SELECT
    'ENQ-1004',
    'Enterprise pricing request',
    'Daniel Walker',
    'daniel.walker@example.com',
    '+1-555-0104',
    'Need annual enterprise pricing and support SLA details.',
    'Sales',
    'Closed'
) AS seed
INNER JOIN enquiry_categories cat ON cat.category_name = seed.category_name
INNER JOIN enquiry_statuses st ON st.status_name = seed.status_name
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  customer_name = VALUES(customer_name),
  email = VALUES(email),
  phone = VALUES(phone),
  message = VALUES(message),
  category_id = VALUES(category_id),
  status_id = VALUES(status_id),
  updated_at = CURRENT_TIMESTAMP;
