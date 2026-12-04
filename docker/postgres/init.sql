-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum types for stock movement types
CREATE TYPE stock_movement_type AS ENUM ('receiving', 'adjustment');
CREATE TYPE adjustment_reason AS ENUM ('damaged', 'expired', 'count_correction', 'other');
CREATE TYPE product_unit AS ENUM ('pieces', 'kg', 'litre', 'carton', 'bundle');

-- Create businesses table
CREATE TABLE businesses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  owner_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone VARCHAR(50),
  business_type VARCHAR(100),
  password_hash VARCHAR(255) NOT NULL,
  licence_status VARCHAR(50) DEFAULT 'trial',
  trial_start_date TIMESTAMP DEFAULT NOW(),
  trial_end_date TIMESTAMP,
  licence_start_date TIMESTAMP,
  licence_end_date TIMESTAMP,
  maintenance_end_date TIMESTAMP,
  is_trial BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Enable RLS (Row Level Security)
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only view their own business (placeholder - Better Auth will handle this)
CREATE POLICY "Users can only access their own business" 
ON businesses FOR ALL 
USING (auth.uid() = id OR email = current_setting('app.current_business_email'));

-- Grant permissions
GRANT ALL ON ALL TABLES TO atx_user;
GRANT ALL ON ALL SEQUENCES TO atx_user;