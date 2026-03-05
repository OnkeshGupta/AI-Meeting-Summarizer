const express = require('express');
const { body } = require('express-validator');
const {
  createMeeting,
  getMeetings,
  getMeetingById,
  retryMeeting,
  deleteMeeting,
} = require('../controllers/meetingController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate);

const createMeetingValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Meeting title is required')
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),
  body('transcript')
    .trim()
    .notEmpty().withMessage('Transcript is required')
    .isLength({ min: 50 }).withMessage('Transcript must be at least 50 characters'),
  body('inputType')
    .optional()
    .isIn(['upload', 'paste', 'manual']).withMessage('Invalid input type'),
];

router.post('/create', createMeetingValidation, createMeeting);
router.get('/', getMeetings);
router.get('/:id', getMeetingById);
router.post('/:id/retry', retryMeeting);
router.delete('/:id', deleteMeeting);

module.exports = router;