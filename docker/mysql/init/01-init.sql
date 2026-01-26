CREATE DATABASE IF NOT EXISTS estateplanner CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE estateplanner;
GRANT ALL PRIVILEGES ON estateplanner.* TO 'estateplanner'@'%';
FLUSH PRIVILEGES;