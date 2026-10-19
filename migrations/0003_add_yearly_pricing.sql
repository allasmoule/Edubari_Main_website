-- Migration: 0003_add_yearly_pricing.sql
-- Add yearly pricing columns to plans and billing_cycle support to subscriptions

ALTER TABLE plans ADD COLUMN IF NOT EXISTS yearly_price NUMERIC(10, 2);
ALTER TABLE plans ADD COLUMN IF NOT EXISTS yearly_old_price NUMERIC(10, 2);

ALTER TABLE subscriptions ADD COLUMN IF NOT EXISTS billing_cycle VARCHAR(20) DEFAULT 'monthly';
ALTER TABLE subscription_requests ADD COLUMN IF NOT EXISTS billing_cycle VARCHAR(20) DEFAULT 'monthly';
