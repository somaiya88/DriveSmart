const { createResult, findResultsByUser } = require('../models/resultModel');

const saveResult = async (req, res) => {
  try {
    const {
      sessionType,
      levelId,
      sessionNumber,
      score,
      passed,
      timeSpentSeconds,
      maxSpeedKmh,
      avgSpeedKmh,
      violationsCount,
      violationTypes,
    } = req.body;

    if (!sessionType || !['practice', 'final_test'].includes(sessionType)) {
      return res.status(400).json({ message: "sessionType must be 'practice' or 'final_test'" });
    }
    if (typeof score !== 'number' || typeof passed !== 'boolean') {
      return res.status(400).json({ message: 'score (number) and passed (boolean) are required' });
    }

    const insertId = await createResult(req.user.id, {
      sessionType,
      levelId,
      sessionNumber,
      score,
      passed,
      timeSpentSeconds,
      maxSpeedKmh,
      avgSpeedKmh,
      violationsCount,
      violationTypes,
    });

    return res.status(201).json({ message: 'Result saved', id: insertId });
  } catch (error) {
    console.error('Save result error:', error.message);
    return res.status(500).json({ message: 'Server error while saving result' });
  }
};

const getMyResults = async (req, res) => {
  try {
    const sessionType = req.query.type || null; // 'practice' | 'final_test' | null (all)
    const results = await findResultsByUser(req.user.id, sessionType);
    return res.status(200).json({ results });
  } catch (error) {
    console.error('Get results error:', error.message);
    return res.status(500).json({ message: 'Server error while fetching results' });
  }
};

module.exports = { saveResult, getMyResults };
