CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES accounts(id),
  org_id UUID REFERENCES organizations(id),
  folder_id UUID,
  title VARCHAR(500) NOT NULL,
  content TEXT, -- TipTap JSON or HTML
  content_text TEXT, -- plain text for search indexing
  is_template BOOLEAN DEFAULT false,
  tags TEXT[],
  security_level VARCHAR(50) DEFAULT 'STANDARD', -- PUBLIC, STANDARD, PRIVATE, NEED_TO_KNOW
  created_by UUID REFERENCES users(id),
  updated_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  deleted_at TIMESTAMP
);

CREATE TABLE document_folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES accounts(id),
  org_id UUID REFERENCES organizations(id),
  parent_id UUID REFERENCES document_folders(id),
  name VARCHAR(255) NOT NULL,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE document_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES documents(id),
  version_number INT NOT NULL,
  content TEXT NOT NULL,
  changed_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT now()
);
