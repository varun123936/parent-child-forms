# Enquiry Backend (Node.js + MySQL)

Backend for `Enquiry_App_Angular` with real MySQL persistence.

## Tech Stack

- Node.js + Express
- MySQL (`mysql2`)
- JWT auth + role-based authorization
- CORS + dotenv + morgan

## Project Structure

```text
backend/
  src/
    app.js
    server.js
    config/database.js
    controllers/auth.controller.js
    controllers/enquiry.controller.js
    middlewares/auth.middleware.js
    routes/auth.routes.js
    routes/enquiry.routes.js
    utils/api-response.js
  sql/schema.sql
  sql/auth_users.sql
  .env.example
  package.json
```

## Database Design (Unique Tables/Constraints)

Tables expected:

1. `enquiry_categories`
2. `enquiry_statuses`
3. `enquiries`
4. `app_users` (for login)

Unique constraints:

- `enquiry_categories.category_name` unique
- `enquiry_statuses.status_name` unique
- `enquiries.enquiry_ref` unique
- `app_users.email` unique

Foreign keys:

- `enquiries.category_id -> enquiry_categories.category_id`
- `enquiries.status_id -> enquiry_statuses.status_id`

## Manual SQL Execution Flow (As Requested)

You said you will run SQL manually, so below is the full SQL you can copy-paste in MySQL.

### 1) Create and select database

```sql
CREATE DATABASE IF NOT EXISTS enquiry_management_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE enquiry_management_db;
```

### 2) Create all required tables

```sql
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
```

### 3) Seed master data (categories and statuses)

Optional reset (use only if you want exactly the 4 predefined records and want to remove old data first):

```sql
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE enquiries;
TRUNCATE TABLE enquiry_categories;
TRUNCATE TABLE enquiry_statuses;
TRUNCATE TABLE app_users;
SET FOREIGN_KEY_CHECKS = 1;
```

```sql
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
```

### 4) Seed / upsert login users (4 predefined records)

```sql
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
```

### 5) Seed / upsert enquiry records (4 predefined records)

```sql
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
```

### 6) If users already exist, enforce role/access mapping

```sql
UPDATE app_users
SET role = 'admin', is_active = 1
WHERE email = 'admin@enquiry.com';

UPDATE app_users
SET role = 'agent', is_active = 1
WHERE email = 'agent@enquiry.com';

UPDATE app_users
SET role = 'admin', is_active = 1
WHERE email = 'admin2@enquiry.com';

UPDATE app_users
SET role = 'agent', is_active = 1
WHERE email = 'agent2@enquiry.com';
```

## Setup Steps

1. Open terminal in backend folder:

```bash
cd Enquiry_App_Angular/backend
```

2. Install dependencies:

```bash
npm install
```

3. Create `.env` from `.env.example` and update DB values:

```env
PORT=5000
CORS_ORIGIN=http://localhost:4200

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=enquiry_management_db
DB_CREATE_DATABASE=false
DB_AUTO_SETUP=false

JWT_SECRET=replace_with_secure_secret
JWT_EXPIRES_IN=8h

AUTH_USERS_TABLE=app_users
AUTH_ID_COLUMN=user_id
AUTH_NAME_COLUMN=full_name
AUTH_EMAIL_COLUMN=email
AUTH_PASSWORD_COLUMN=password
AUTH_ROLE_COLUMN=role
AUTH_ACTIVE_COLUMN=is_active
```

4. Start backend:

```bash
npm run dev
```

or

```bash
npm start
```

## Backend Flow (End-to-End)

1. Backend starts (`src/server.js`).
2. DB connection is validated (`initializeDatabase()`).
3. Since `DB_AUTO_SETUP=false`, SQL is not auto-executed.
4. Login requests go to `/api/auth/login`.
5. Login returns JWT token + user role (`admin` or `agent`).
6. Angular sends token in `Authorization: Bearer <token>`.
7. Protected routes in `/api/Enquiry` validate token and role.
8. Routes -> controllers -> MySQL -> API response in standard shape:

```json
{
  "error": [],
  "result": true,
  "data": [],
  "message": "Success message"
}
```

## API Endpoints

Auth:

- `POST /api/auth/login`

Base URL: `http://localhost:5000/api/Enquiry`

Enquiry:

- `POST /filter-enquiries`
- `GET /get-enquiries`
- `GET /get-enquiry/:id`
- `POST /create-enquiry`
- `PUT /update-enquiry/:id`
- `DELETE /delete-enquiry/:id`

Category:

- `GET /get-categories`
- `POST /create-category`
- `PUT /update-category/:id`
- `DELETE /delete-category/:id`

Status:

- `GET /get-statuses`
- `POST /create-status`
- `PUT /update-status/:id`
- `DELETE /delete-status/:id`

Health:

- `GET /api/health`

## Role Access Matrix

`admin`:

- Full access to enquiries/categories/statuses (all CRUD + filter/list).

`agent`:

- Allowed:
  - `filter/get/create/update` enquiries
  - `get` categories
  - `get` statuses
- Not allowed:
  - `delete` enquiries
  - `create/update/delete` categories
  - `create/update/delete` statuses

## Frontend Connection

Frontend has been configured to use this backend:

- `src/environments/environment.ts`
- `src/environments/environment.development.ts`
- `src/environments/environment.production.ts`

All set to:

```ts
apiBaseUrl: 'http://localhost:5000'
```

## Run Order

1. Start MySQL server.
2. Start backend (`backend` folder).
3. Start Angular frontend (`Enquiry_App_Angular` root):

```bash
npm start
```

## Notes

- Frontend login is now real backend login (no mock).
- Delete category/status will fail with conflict if linked enquiries exist (FK protection).
