const { markTopicComplete, findCompletedTopicsByUser } = require('../models/learningModel');

const saveProgress = async (req, res) => {
  try {
    const { topicId, quizScore, quizTotal } = req.body;

    if (!topicId || typeof topicId !== 'string') {
      return res.status(400).json({ message: 'topicId (string) is required' });
    }

    // quizScore/quizTotal are optional (a topic might have no quiz), but if
    // provided they must be non-negative numbers.
    const score = quizScore === undefined || quizScore === null ? null : Number(quizScore);
    const total = quizTotal === undefined || quizTotal === null ? null : Number(quizTotal);

    if (score !== null && (Number.isNaN(score) || score < 0)) {
      return res.status(400).json({ message: 'quizScore must be a non-negative number' });
    }
    if (total !== null && (Number.isNaN(total) || total < 0)) {
      return res.status(400).json({ message: 'quizTotal must be a non-negative number' });
    }

    await markTopicComplete(req.user.id, topicId, score, total);

    return res.status(201).json({ message: 'Learning progress saved' });
  } catch (error) {
    console.error('Save learning progress error:', error.message);
    return res.status(500).json({ message: 'Server error while saving learning progress' });
  }
};

const getProgress = async (req, res) => {
  try {
    const rows = await findCompletedTopicsByUser(req.user.id);
    return res.status(200).json({
      completedTopics: rows.map((row) => row.topic_id),
      progress: rows.map((row) => ({
        topicId: row.topic_id,
        quizScore: row.quiz_score,
        quizTotal: row.quiz_total,
        completedAt: row.completed_at,
      })),
    });
  } catch (error) {
    console.error('Get learning progress error:', error.message);
    return res.status(500).json({ message: 'Server error while fetching learning progress' });
  }
};

module.exports = { saveProgress, getProgress };
