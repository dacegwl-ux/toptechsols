CREATE TABLE IF NOT EXISTS indexnow_state (
  host VARCHAR(255) NOT NULL,
  path_hash CHAR(64) NOT NULL,
  path VARCHAR(1024) NOT NULL,
  fingerprint CHAR(64) NOT NULL,
  PRIMARY KEY (host, path_hash)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
