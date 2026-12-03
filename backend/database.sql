-- Run this inside your existing `drivesmart` database (phpMyAdmin -> SQL tab,
-- or `mysql -u root drivesmart < database.sql`).
--
-- The backend code (models/userModel.js) expects a table called `users`
-- with exactly these columns. If your existing "User" class/table uses
-- different column names, either rename them to match this, or update
-- models/userModel.js to match your existing columns instead.

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'learner',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Stores every finished Practice session AND every Final Test attempt.
-- `session_type` tells them apart. `level_id`/`session_number` are only
-- filled in for practice sessions (NULL for final tests).
CREATE TABLE IF NOT EXISTS session_results (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  session_type ENUM('practice', 'final_test') NOT NULL,
  level_id INT NULL,
  session_number INT NULL,
  score INT NOT NULL,
  passed BOOLEAN NOT NULL,
  time_spent_seconds INT NOT NULL DEFAULT 0,
  max_speed_kmh DECIMAL(5,1) NOT NULL DEFAULT 0,
  avg_speed_kmh DECIMAL(5,1) NOT NULL DEFAULT 0,
  violations_count INT NOT NULL DEFAULT 0,
  violation_types JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Stores which Learning topics (videos + quizzes) each user has completed,
-- plus their quiz score for that topic. `topic_id` matches the string ids
-- from lib/syllabus.ts (e.g. 'traffic-signs'). One row per user per topic;
-- completing/retaking the same topic just updates the existing row
-- (score, quiz_total, completed_at) instead of creating a duplicate.
CREATE TABLE IF NOT EXISTS learning_progress (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  topic_id VARCHAR(64) NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT TRUE,
  quiz_score INT NULL,
  quiz_total INT NULL,
  completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_user_topic (user_id, topic_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- If you already created learning_progress before this update, just run
-- these two lines instead of the CREATE TABLE above:
-- ALTER TABLE learning_progress ADD COLUMN quiz_score INT NULL;
-- ALTER TABLE learning_progress ADD COLUMN quiz_total INT NULL;
