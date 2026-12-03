const { pool } = require('../config/db');

const createResult = async (userId, data) => {
  const {
    sessionType,
    levelId = null,
    sessionNumber = null,
    score,
    passed,
    timeSpentSeconds = 0,
    maxSpeedKmh = 0,
    avgSpeedKmh = 0,
    violationsCount = 0,
    violationTypes = [],
  } = data;

  const [result] = await pool.query(
    `INSERT INTO session_results
      (user_id, session_type, level_id, session_number, score, passed,
       time_spent_seconds, max_speed_kmh, avg_speed_kmh, violations_count, violation_types)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      sessionType,
      levelId,
      sessionNumber,
      score,
      passed,
      timeSpentSeconds,
      maxSpeedKmh,
      avgSpeedKmh,
      violationsCount,
      JSON.stringify(violationTypes),
    ]
  );
  return result.insertId;
};

const findResultsByUser = async (userId, sessionType = null) => {
  const query = sessionType
    ? 'SELECT * FROM session_results WHERE user_id = ? AND session_type = ? ORDER BY created_at DESC'
    : 'SELECT * FROM session_results WHERE user_id = ? ORDER BY created_at DESC';
  const params = sessionType ? [userId, sessionType] : [userId];

  const [rows] = await pool.query(query, params);
  return rows.map((row) => ({
    ...row,
    violation_types: row.violation_types ? JSON.parse(row.violation_types) : [],
  }));
};

module.exports = { createResult, findResultsByUser };
