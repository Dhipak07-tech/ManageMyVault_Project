-- ============================================
-- CORE PASSWORD TABLE
-- ============================================
CREATE TABLE passwords (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id            UUID NOT NULL REFERENCES accounts(id),
  org_id                UUID REFERENCES organizations(id),          -- NULL = personal or global
  asset_id              UUID REFERENCES assets(id),                 -- optional link to asset
  name                  VARCHAR(255) NOT NULL,
  username              VARCHAR(255),
  password_encrypted    TEXT NOT NULL,
  password_iv           VARCHAR(255) NOT NULL,
  password_tag          VARCHAR(255) NOT NULL,                      -- AES-GCM auth tag
  url                   VARCHAR(2000),
  notes_encrypted       TEXT,
  notes_iv              VARCHAR(255),
  notes_tag             VARCHAR(255),
  otp_secret_encrypted  TEXT,                                       -- TOTP secret for 2FA codes
  otp_iv                VARCHAR(255),
  otp_tag               VARCHAR(255),
  tags                  TEXT[] DEFAULT '{}',
  category              VARCHAR(100),                               -- e.g. Server, Network, Application
  password_strength     SMALLINT DEFAULT 0,                        -- 0-100
  is_personal           BOOLEAN DEFAULT false,                     -- only visible to creator
  is_global             BOOLEAN DEFAULT false,                     -- visible across all orgs in account
  is_favourite          BOOLEAN DEFAULT false,
  is_archived           BOOLEAN DEFAULT false,
  last_rotated_at       TIMESTAMP,
  rotation_interval_days INT,
  next_rotation_at      TIMESTAMP,
  rotation_reminder_sent BOOLEAN DEFAULT false,
  auto_rotate_enabled   BOOLEAN DEFAULT false,
  restricted_to_roles   TEXT[] DEFAULT '{}',                       -- empty = all roles can access
  require_reason        BOOLEAN DEFAULT false,                     -- force reason input on reveal
  created_by            UUID NOT NULL REFERENCES users(id),
  updated_by            UUID REFERENCES users(id),
  created_at            TIMESTAMP NOT NULL DEFAULT now(),
  updated_at            TIMESTAMP NOT NULL DEFAULT now(),
  deleted_at            TIMESTAMP,
  deleted_by            UUID REFERENCES users(id)
);

CREATE INDEX idx_passwords_account   ON passwords(account_id);
CREATE INDEX idx_passwords_org       ON passwords(org_id);
CREATE INDEX idx_passwords_created   ON passwords(created_by);
CREATE INDEX idx_passwords_deleted   ON passwords(deleted_at);
CREATE INDEX idx_passwords_personal  ON passwords(is_personal, created_by);
CREATE INDEX idx_passwords_global    ON passwords(is_global, account_id);
CREATE INDEX idx_passwords_rotation  ON passwords(next_rotation_at) WHERE deleted_at IS NULL;

-- ============================================
-- PASSWORD HISTORY
-- ============================================
CREATE TABLE password_history (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  password_id           UUID NOT NULL REFERENCES passwords(id) ON DELETE CASCADE,
  password_encrypted    TEXT NOT NULL,
  password_iv           VARCHAR(255) NOT NULL,
  password_tag          VARCHAR(255) NOT NULL,
  changed_by            UUID NOT NULL REFERENCES users(id),
  change_reason         TEXT,
  created_at            TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX idx_pwd_history_password ON password_history(password_id, created_at DESC);

-- ============================================
-- SHARE LINKS (SafeShare)
-- ============================================
CREATE TABLE password_share_links (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  password_id           UUID NOT NULL REFERENCES passwords(id) ON DELETE CASCADE,
  token                 VARCHAR(255) UNIQUE NOT NULL,
  token_hash            VARCHAR(255) UNIQUE NOT NULL,
  created_by            UUID NOT NULL REFERENCES users(id),
  label                 VARCHAR(255),
  recipient_email       VARCHAR(255),
  expires_at            TIMESTAMP,
  max_views             INT,
  view_count            INT NOT NULL DEFAULT 0,
  is_active             BOOLEAN NOT NULL DEFAULT true,
  require_pin           BOOLEAN NOT NULL DEFAULT false,
  pin_hash              VARCHAR(255),
  pin_attempts          SMALLINT DEFAULT 0,
  ip_whitelist          INET[],
  last_accessed_at      TIMESTAMP,
  last_accessed_ip      INET,
  revoked_at            TIMESTAMP,
  revoked_by            UUID REFERENCES users(id),
  revoke_reason         TEXT,
  created_at            TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX idx_share_token     ON password_share_links(token_hash);
CREATE INDEX idx_share_password  ON password_share_links(password_id);
CREATE INDEX idx_share_active    ON password_share_links(is_active, expires_at);

-- ============================================
-- ACCESS LOG (every view, copy, reveal, share)
-- ============================================
CREATE TABLE password_access_log (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  password_id           UUID NOT NULL REFERENCES passwords(id),
  accessed_by           UUID REFERENCES users(id),               -- NULL for share link access
  share_link_id         UUID REFERENCES password_share_links(id),
  action                VARCHAR(50) NOT NULL,
  reason                TEXT,                                    -- if require_reason = true
  ip_address            INET,
  user_agent            TEXT,
  geo_country           VARCHAR(100),
  accessed_at           TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX idx_access_log_password ON password_access_log(password_id, accessed_at DESC);
CREATE INDEX idx_access_log_user     ON password_access_log(accessed_by, accessed_at DESC);

-- ============================================
-- PASSWORD FOLDERS
-- ============================================
CREATE TABLE password_folders (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id            UUID NOT NULL REFERENCES accounts(id),
  org_id                UUID REFERENCES organizations(id),
  parent_id             UUID REFERENCES password_folders(id),
  name                  VARCHAR(255) NOT NULL,
  color                 VARCHAR(7),
  icon                  VARCHAR(50),
  created_by            UUID NOT NULL REFERENCES users(id),
  created_at            TIMESTAMP NOT NULL DEFAULT now(),
  updated_at            TIMESTAMP NOT NULL DEFAULT now()
);

ALTER TABLE passwords ADD COLUMN folder_id UUID REFERENCES password_folders(id);
CREATE INDEX idx_passwords_folder ON passwords(folder_id);

-- ============================================
-- PASSWORD TAGS (account-level tag registry)
-- ============================================
CREATE TABLE password_tags (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id  UUID NOT NULL REFERENCES accounts(id),
  name        VARCHAR(100) NOT NULL,
  color       VARCHAR(7) NOT NULL DEFAULT '#6366F1',
  UNIQUE(account_id, name)
);

-- ============================================
-- ROTATION SCHEDULES
-- ============================================
CREATE TABLE rotation_schedules (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  password_id           UUID NOT NULL REFERENCES passwords(id),
  interval_days         INT NOT NULL,
  next_run_at           TIMESTAMP NOT NULL,
  last_run_at           TIMESTAMP,
  notify_days_before    INT DEFAULT 7,
  notify_users          UUID[],
  is_active             BOOLEAN DEFAULT true,
  created_at            TIMESTAMP DEFAULT now()
);
