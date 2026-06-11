CREATE TABLE audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES accounts(id),
  org_id UUID REFERENCES organizations(id),
  user_id UUID REFERENCES users(id),
  action VARCHAR(100) NOT NULL, -- CREATE, UPDATE, DELETE, VIEW, REVEAL, EXPORT, LOGIN, LOGOUT
  resource_type VARCHAR(100) NOT NULL,
  resource_id UUID,
  resource_name VARCHAR(255),
  old_values JSONB,
  new_values JSONB,
  ip_address VARCHAR(45),
  user_agent TEXT,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES accounts(id),
  user_id UUID REFERENCES users(id),
  type VARCHAR(100) NOT NULL, -- EXPIRY_WARNING, PASSWORD_AGE, SHARE_RECEIVED, ASSET_CHANGED, INTEGRATION_FAIL
  title VARCHAR(255) NOT NULL,
  body TEXT,
  resource_type VARCHAR(100),
  resource_id UUID,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES accounts(id),
  name VARCHAR(255) NOT NULL,
  type VARCHAR(100) NOT NULL, -- MS365, ACTIVE_DIRECTORY, CONNECTWISE, AUTOTASK, NINJA_RMM, SLACK, TEAMS
  is_enabled BOOLEAN DEFAULT false,
  credentials JSONB, -- encrypted
  config JSONB DEFAULT '{}',
  last_sync_at TIMESTAMP,
  last_sync_status VARCHAR(50),
  last_sync_message TEXT,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE webhooks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES accounts(id),
  name VARCHAR(255) NOT NULL,
  url VARCHAR(1000) NOT NULL,
  secret VARCHAR(255),
  events TEXT[],
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES accounts(id),
  user_id UUID REFERENCES users(id),
  name VARCHAR(255) NOT NULL,
  key_hash VARCHAR(255) UNIQUE NOT NULL,
  key_prefix VARCHAR(20) NOT NULL, -- first 8 chars shown in UI
  scopes TEXT[],
  last_used_at TIMESTAMP,
  expires_at TIMESTAMP,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT now()
);
