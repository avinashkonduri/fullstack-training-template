-- Create Roles table
CREATE TABLE roles (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Insert our three roles:
INSERT INTO roles (name, description)
VALUES
('ADMIN', 'Application administrator'),
('SUPPORT_TEAM', 'Technical support engineer'),
('USER', 'Employee or service requester');

SELECT * FROM roles;

-- Step 2: Create Users table
CREATE TABLE users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Step 3: Create User Roles table
CREATE TABLE user_roles (
    user_id INTEGER NOT NULL,
    role_id INTEGER NOT NULL,

    PRIMARY KEY (user_id, role_id),

    CONSTRAINT fk_user_roles_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_user_roles_role
        FOREIGN KEY (role_id)
        REFERENCES roles(id)
        ON DELETE CASCADE
);

-- Step 4: Create Permissions table
CREATE TABLE permissions (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    code VARCHAR(100) NOT NULL UNIQUE,

    description VARCHAR(255)
);

-- Insert application permissions:
INSERT INTO permissions (code, description)
VALUES
('DASHBOARD_VIEW', 'Access dashboard'),

('REQUEST_CREATE', 'Create service requests'),

('REQUEST_VIEW_ALL', 'View all service requests'),

('REQUEST_VIEW_OWN', 'View own service requests'),

('REQUEST_VIEW_ASSIGNED', 'View assigned requests'),

('REQUEST_UPDATE_ALL', 'Update any service request'),

('REQUEST_UPDATE_OWN', 'Update own open requests'),

('REQUEST_UPDATE_STATUS', 'Update assigned request status'),

('REQUEST_ASSIGN', 'Assign requests to support teams'),

('REQUEST_RESOLVE', 'Resolve assigned requests'),

('REQUEST_DELETE', 'Delete service requests'),

('USER_MANAGE', 'Manage application users'),

('ROLE_MANAGE', 'Manage roles and permissions'),

('TEAM_MANAGE', 'Manage support teams'),

('REPORT_VIEW', 'View application reports');

-- Step 5: Create Role Permissions table
CREATE TABLE role_permissions (
    role_id INTEGER NOT NULL,
    permission_id INTEGER NOT NULL,

    PRIMARY KEY (role_id, permission_id),

    FOREIGN KEY (role_id)
        REFERENCES roles(id)
        ON DELETE CASCADE,

    FOREIGN KEY (permission_id)
        REFERENCES permissions(id)
        ON DELETE CASCADE
);

-- Step 6: Assign permissions to Admin
-- Admin receives all existing permissions.
INSERT INTO role_permissions (role_id, permission_id)

SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p

WHERE r.name = 'ADMIN';

-- Step 7: Assign permissions to Support Team
INSERT INTO role_permissions (role_id, permission_id)

SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p

WHERE r.name = 'SUPPORT_TEAM'

AND p.code IN (
    'DASHBOARD_VIEW',
    'REQUEST_CREATE',
    'REQUEST_VIEW_OWN',
    'REQUEST_VIEW_ASSIGNED',
    'REQUEST_UPDATE_OWN',
    'REQUEST_UPDATE_STATUS',
    'REQUEST_RESOLVE'
);

-- Step 8: Assign permissions to User
INSERT INTO role_permissions (role_id, permission_id)

SELECT r.id, p.id
FROM roles r
CROSS JOIN permissions p

WHERE r.name = 'USER'

AND p.code IN (
    'DASHBOARD_VIEW',
    'REQUEST_CREATE',
    'REQUEST_VIEW_OWN',
    'REQUEST_UPDATE_OWN'
);

-- Step 9: Verify role permissions using JOIN
SELECT
    r.name AS role,
    p.code AS permission,
    p.description

FROM role_permissions rp

INNER JOIN roles r
    ON rp.role_id = r.id

INNER JOIN permissions p
    ON rp.permission_id = p.id

ORDER BY r.name, p.code;

-- Verify counts with SQL:
SELECT
    r.name AS role,
    COUNT(rp.permission_id) AS total_permissions

FROM roles r

LEFT JOIN role_permissions rp
    ON r.id = rp.role_id

GROUP BY r.id, r.name

ORDER BY total_permissions DESC;

-- Create Support Teams table
CREATE TABLE support_teams (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    name VARCHAR(100) NOT NULL UNIQUE,

    description VARCHAR(255),

    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT INTO support_teams (name, description)
VALUES
('Hardware Support', 'Laptop, desktop and printer issues'),
('Software Support', 'Application and software issues'),
('Network Support', 'VPN and network issues'),
('Support Team A', 'General technical support'),
('Support Team B', 'General technical support');

-- Create Team Members table
CREATE TABLE team_members (
    team_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,

    PRIMARY KEY (team_id, user_id),

    FOREIGN KEY (team_id)
        REFERENCES support_teams(id)
        ON DELETE CASCADE,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);

ALTER TABLE service_requests

ADD COLUMN requested_by_id INTEGER
    REFERENCES users(id),

ADD COLUMN assigned_team_id INTEGER
    REFERENCES support_teams(id);

CREATE INDEX idx_requests_requested_by
ON service_requests(requested_by_id);

CREATE INDEX idx_requests_assigned_team
ON service_requests(assigned_team_id);

SELECT *
FROM service_requests
WHERE requested_by_id = 10;

SELECT sr.*
FROM service_requests sr

INNER JOIN team_members tm
    ON sr.assigned_team_id = tm.team_id

WHERE tm.user_id = 20;

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email_lower
ON users (LOWER(email));