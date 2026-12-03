const { pool } = require('../config/db');

// Marks a topic as completed for a user, with their quiz score for that
// topic. If it was already marked complete before (e.g. retaking the
// quiz), this updates the existing row instead of creating a duplicate
// (see UNIQUE KEY unique_user_topic).
const markTopicComplete = async (userId, topicId, quizScore = null, quizTotal = null) => {
  await pool.query(
    `INSERT INTO learning_progress (user_id, topic_id, completed, quiz_score, quiz_total, completed_at)
     VALUES (?, ?, TRUE, ?, ?, CURRENT_TIMESTAMP)
     ON DUPLICATE KEY UPDATE
       completed = TRUE,
       quiz_score = VALUES(quiz_score),
       quiz_total = VALUES(quiz_total),
       completed_at = CURRENT_TIMESTAMP`,
    [userId, topicId, quizScore, quizTotal]
  );
};

// Returns each completed topic for this user, including their quiz score.
const findCompletedTopicsByUser = async (userId) => {
  const [rows] = await pool.query(
    `SELECT topic_id, quiz_score, quiz_total, completed_at
     FROM learning_progress WHERE user_id = ? AND completed = TRUE`,
    [userId]
  );
  return rows;
};

module.exports = { markTopicComplete, findCompletedTopicsByUser };
