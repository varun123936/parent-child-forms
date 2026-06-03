CREATE TABLE IF NOT EXISTS app_users (
  user_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'agent') NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id),
  UNIQUE KEY uq_app_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Example predefined users (plain password for quick setup)
-- Replace passwords after first login in real deployment.
INSERT INTO app_users (full_name, email, password, role, is_active)
VALUES
  ('Admin User', 'admin@enquiry.com', 'admin123', 'admin', 1),
  ('Support Agent', 'agent@enquiry.com', 'agent123', 'agent', 1),
  ('Operations Admin', 'admin2@enquiry.com', 'admin123', 'admin', 1),
  ('Sales Agent', 'agent2@enquiry.com', 'agent123', 'agent', 1)
ON DUPLICATE KEY UPDATE
  full_name = VALUES(full_name),
  role = VALUES(role),
  is_active = VALUES(is_active),
  updated_at = CURRENT_TIMESTAMP;
