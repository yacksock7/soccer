-- Seed initial SUPER_ADMIN account
-- Password is bcrypt hash of "changeme"
INSERT INTO admins (id, username, password_hash, name, role, must_change_password, created_at, updated_at)
VALUES (
    1,
    'admin',
    '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy',
    'Super Admin',
    'SUPER_ADMIN',
    true,
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;

-- Seed initial team info
INSERT INTO team_info (id, team_name, slogan, created_at, updated_at)
VALUES (
    1,
    'APOLLO FC',
    'RISE TOGETHER',
    NOW(),
    NOW()
) ON CONFLICT (id) DO NOTHING;
