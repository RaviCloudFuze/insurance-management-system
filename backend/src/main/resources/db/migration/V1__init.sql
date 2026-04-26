CREATE TABLE users (
    id         BIGSERIAL PRIMARY KEY,
    email      VARCHAR(160) NOT NULL UNIQUE,
    password   VARCHAR(200) NOT NULL,
    full_name  VARCHAR(160) NOT NULL,
    role       VARCHAR(20)  NOT NULL CHECK (role IN ('ADMIN','AGENT','CUSTOMER')),
    enabled    BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE customers (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT       REFERENCES users(id) ON DELETE SET NULL,
    full_name  VARCHAR(160) NOT NULL,
    email      VARCHAR(160) NOT NULL,
    phone      VARCHAR(40),
    address    TEXT,
    dob        DATE,
    created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_customers_email ON customers(email);

CREATE TABLE policies (
    id              BIGSERIAL PRIMARY KEY,
    policy_number   VARCHAR(40)  NOT NULL UNIQUE,
    customer_id     BIGINT       NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    agent_id        BIGINT       REFERENCES users(id) ON DELETE SET NULL,
    type            VARCHAR(20)  NOT NULL CHECK (type IN ('HEALTH','VEHICLE','LIFE')),
    status          VARCHAR(20)  NOT NULL CHECK (status IN ('ACTIVE','EXPIRED','CANCELLED')),
    coverage_amount NUMERIC(14,2) NOT NULL,
    premium_amount  NUMERIC(14,2) NOT NULL,
    start_date      DATE         NOT NULL,
    end_date        DATE         NOT NULL,
    created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_policies_customer ON policies(customer_id);
CREATE INDEX idx_policies_status   ON policies(status);
CREATE INDEX idx_policies_type     ON policies(type);

CREATE TABLE claims (
    id           BIGSERIAL PRIMARY KEY,
    claim_number VARCHAR(40)  NOT NULL UNIQUE,
    policy_id    BIGINT       NOT NULL REFERENCES policies(id) ON DELETE CASCADE,
    amount       NUMERIC(14,2) NOT NULL,
    description  TEXT         NOT NULL,
    status       VARCHAR(20)  NOT NULL CHECK (status IN ('PENDING','APPROVED','REJECTED')),
    reviewed_by  BIGINT       REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at  TIMESTAMP,
    filed_at     TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_claims_policy ON claims(policy_id);
CREATE INDEX idx_claims_status ON claims(status);

CREATE TABLE activity_logs (
    id          BIGSERIAL PRIMARY KEY,
    actor_id    BIGINT       REFERENCES users(id) ON DELETE SET NULL,
    action      VARCHAR(60)  NOT NULL,
    entity_type VARCHAR(40)  NOT NULL,
    entity_id   BIGINT,
    detail      TEXT,
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_activity_actor_time ON activity_logs(actor_id, created_at);
