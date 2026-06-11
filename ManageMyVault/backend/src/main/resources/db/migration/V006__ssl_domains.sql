CREATE TABLE ssl_certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES accounts(id),
  org_id UUID REFERENCES organizations(id),
  domain VARCHAR(255) NOT NULL,
  issuer VARCHAR(255),
  subject_alt_names TEXT[],
  issued_at TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  thumbprint VARCHAR(255),
  auto_renewed BOOLEAN DEFAULT false,
  linked_config_id UUID,
  notes TEXT,
  tags TEXT[],
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

CREATE TABLE domains (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES accounts(id),
  org_id UUID REFERENCES organizations(id),
  domain_name VARCHAR(255) NOT NULL,
  registrar VARCHAR(255),
  registered_at TIMESTAMP,
  expires_at TIMESTAMP NOT NULL,
  auto_renew BOOLEAN DEFAULT false,
  nameservers TEXT[],
  notes TEXT,
  tags TEXT[],
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);
