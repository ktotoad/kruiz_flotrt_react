-- Initialize database and user permissions
-- This script runs automatically when PostgreSQL container starts for the first time
-- PostgreSQL automatically creates the database and user specified in environment variables
-- This script ensures proper schema-level permissions

-- Note: The database and user are already created by POSTGRES_DB and POSTGRES_USER
-- We're already connected to the target database at this point

-- Grant all privileges on public schema to the database owner
-- The user specified in POSTGRES_USER is already the owner, but we ensure schema permissions
GRANT ALL PRIVILEGES ON SCHEMA public TO CURRENT_USER;

-- Grant privileges on existing objects (if any)
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO CURRENT_USER;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO CURRENT_USER;

-- Set default privileges for future objects created by the user
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO CURRENT_USER;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO CURRENT_USER;

