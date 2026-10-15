-- Add Bangladesh administrative geographic fields to clients table
ALTER TABLE clients ADD COLUMN IF NOT EXISTS division VARCHAR(100);
ALTER TABLE clients ADD COLUMN IF NOT EXISTS district VARCHAR(100);
ALTER TABLE clients ADD COLUMN IF NOT EXISTS upazila VARCHAR(100);
ALTER TABLE clients ADD COLUMN IF NOT EXISTS address TEXT;

CREATE INDEX IF NOT EXISTS clients_division_idx ON clients (division);
CREATE INDEX IF NOT EXISTS clients_district_idx ON clients (district);
