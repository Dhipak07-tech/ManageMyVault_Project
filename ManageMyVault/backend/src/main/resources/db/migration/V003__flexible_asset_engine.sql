CREATE TABLE asset_types (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES accounts(id),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  icon VARCHAR(100),
  color VARCHAR(7),
  description TEXT,
  is_system BOOLEAN DEFAULT false, -- system types can't be deleted
  sidebar_category VARCHAR(100),
  sidebar_order INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT now(),
  UNIQUE(account_id, slug)
);

CREATE TABLE asset_type_fields (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_type_id UUID REFERENCES asset_types(id),
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL,
  field_type VARCHAR(50) NOT NULL,
  -- field_type options: text, textarea, richtext, number, date, datetime, url, email,
  -- password_link, dropdown, multi_select, checkbox, file, asset_link, ip_address
  is_required BOOLEAN DEFAULT false,
  is_searchable BOOLEAN DEFAULT true,
  is_shown_in_list BOOLEAN DEFAULT false,
  default_value TEXT,
  options JSONB, -- for dropdown/multi_select: ["opt1","opt2"]
  linked_asset_type_id UUID REFERENCES asset_types(id), -- for asset_link fields
  field_order INT DEFAULT 0,
  hint_text VARCHAR(500)
);

CREATE TABLE assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES accounts(id),
  org_id UUID REFERENCES organizations(id),
  asset_type_id UUID REFERENCES asset_types(id),
  name VARCHAR(255) NOT NULL,
  fields JSONB DEFAULT '{}', -- all field values stored here
  tags TEXT[],
  is_archived BOOLEAN DEFAULT false,
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  deleted_at TIMESTAMP
);

CREATE TABLE asset_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  asset_id UUID REFERENCES assets(id),
  version_number INT NOT NULL,
  fields_snapshot JSONB NOT NULL,
  changed_fields TEXT[],
  changed_by UUID REFERENCES users(id),
  change_summary TEXT,
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE asset_relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_asset_id UUID REFERENCES assets(id),
  to_asset_id UUID REFERENCES assets(id),
  relationship_type VARCHAR(100),
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT now(),
  UNIQUE(from_asset_id, to_asset_id, relationship_type)
);

CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES accounts(id),
  name VARCHAR(100) NOT NULL,
  color VARCHAR(7),
  UNIQUE(account_id, name)
);
