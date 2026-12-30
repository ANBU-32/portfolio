CREATE TABLE users (
    id VARCHAR(128) PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    CONSTRAINT uq_users_username UNIQUE (username)
);

CREATE TABLE projects (
    id VARCHAR(128) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    category VARCHAR(100),
    description VARCHAR(5000) NOT NULL,
    image VARCHAR(2048),
    github_url VARCHAR(2048),
    live_url VARCHAR(2048),
    technologies VARCHAR(500),
    featured BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE skills (
    id VARCHAR(128) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    level VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    proficiency INTEGER NOT NULL CHECK (proficiency BETWEEN 0 AND 100),
    icon VARCHAR(2048)
);

CREATE TABLE experiences (
    id VARCHAR(128) PRIMARY KEY,
    company VARCHAR(200) NOT NULL,
    role VARCHAR(200) NOT NULL,
    duration VARCHAR(100) NOT NULL,
    location VARCHAR(200) NOT NULL,
    description VARCHAR(5000) NOT NULL,
    technologies VARCHAR(500) NOT NULL
);

CREATE TABLE contacts (
    id VARCHAR(128) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL,
    subject VARCHAR(200) NOT NULL,
    message VARCHAR(5000) NOT NULL,
    created_at TIMESTAMP WITHOUT TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
