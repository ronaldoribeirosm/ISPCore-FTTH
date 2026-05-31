-- ISP CORE - Database initialization
-- Extensions only; application tables are created by EF Core EnsureCreated()
-- Seed data is applied by DatabaseSeeder.cs at API startup
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
