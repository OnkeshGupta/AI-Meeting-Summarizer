// controllers/meetingController.js
// Handles CRUD operations and AI processing for meetings

const { validationResult } = require('express-validator');
const Meeting = require('../models/Meeting');
const { summarizeMeeting } = require('../services/openaiService');

/**
 * POST /meetings/create
 * Create a meeting and trigger AI summarization
 */
const createMeeting = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map(e => e.msg),
      });
    }

    const { title, transcript, inputType } = req.body;

    // Create meeting record with 'processing' status
    const meeting = await Meeting.create({
      userId: req.user._id,
      title,
      transcript,
      inputType: inputType || 'manual',
      status: 'processing',
    });

    // Run AI summarization asynchronously
    // We respond immediately so the client can poll for results
    processMeetingAsync(meeting._id, transcript);

    res.status(201).json({
      success: true,
      message: 'Meeting created. AI processing has started.',
      data: { meeting },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Background processing function - calls OpenAI and updates meeting
 */
const processMeetingAsync = async (meetingId, transcript) => {
  try {
    const result = await summarizeMeeting(transcript);
    
    await Meeting.findByIdAndUpdate(meetingId, {
      summary: result.summary,
      keyPoints: result.keyPoints,
      actionItems: result.actionItems,
      decisions: result.decisions,
      status: 'completed',
    });

    console.log(`✅ Meeting ${meetingId} processed successfully`);

  } catch (error) {
    console.error(`❌ Meeting ${meetingId} processing failed:`, error.message);
    
    await Meeting.findByIdAndUpdate(meetingId, {
      status: 'failed',
      errorMessage: error.message,
    });
  }
};

/**
 * POST /meetings/:id/retry
 * Retry AI processing for a failed meeting
 */
const retryMeeting = async (req, res, next) => {
  try {
    const meeting = await Meeting.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found.',
      });
    }

    if (meeting.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Meeting is already processed.',
      });
    }

    // Reset to processing and retry
    await Meeting.findByIdAndUpdate(meeting._id, {
      status: 'processing',
      errorMessage: null,
    });

    processMeetingAsync(meeting._id, meeting.transcript);

    res.json({
      success: true,
      message: 'Retry initiated. AI is reprocessing your meeting.',
    });

  } catch (error) {
    next(error);
  }
};

/**
 * GET /meetings
 * Get all meetings for authenticated user, with search
 */
const getMeetings = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Build query - always filter by userId for security
    const query = { userId: req.user._id };

    // Add search filter if provided
    if (search && search.trim()) {
      query.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { summary: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    const [meetings, total] = await Promise.all([
      Meeting.find(query)
        .select('-transcript -searchText') // Exclude large fields in list view
        .sort({ createdAt: -1 }) // Newest first
        .skip(skip)
        .limit(parseInt(limit)),
      Meeting.countDocuments(query),
    ]);

    res.json({
      success: true,
      data: {
        meetings,
        pagination: {
          total,
          page: parseInt(page),
          limit: parseInt(limit),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * GET /meetings/:id
 * Get single meeting with full details
 */
const getMeetingById = async (req, res, next) => {
  try {
    // Always filter by userId to prevent unauthorized access
    const meeting = await Meeting.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).select('-searchText');

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found.',
      });
    }

    res.json({
      success: true,
      data: { meeting },
    });

  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /meetings/:id
 * Delete a meeting
 */
const deleteMeeting = async (req, res, next) => {
  try {
    const meeting = await Meeting.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!meeting) {
      return res.status(404).json({
        success: false,
        message: 'Meeting not found.',
      });
    }

    res.json({
      success: true,
      message: 'Meeting deleted successfully.',
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  createMeeting,
  getMeetings,
  getMeetingById,
  retryMeeting,
  deleteMeeting,
};