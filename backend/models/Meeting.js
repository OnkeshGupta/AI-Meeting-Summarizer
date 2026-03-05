const mongoose = require('mongoose');

const actionItemSchema = new mongoose.Schema({
  task: { type: String, required: true },
  assignee: { type: String, default: 'Unassigned' },
  priority: { 
    type: String, 
    enum: ['high', 'medium', 'low'], 
    default: 'medium' 
  },
}, { _id: false });

const meetingSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true, 
    },
    title: {
      type: String,
      required: [true, 'Meeting title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    transcript: {
      type: String,
      required: [true, 'Transcript is required'],
      minlength: [50, 'Transcript must be at least 50 characters'],
    },
    summary: {
      type: String,
      default: null,
    },
    keyPoints: {
      type: [String],
      default: [],
    },
    actionItems: {
      type: [actionItemSchema],
      default: [],
    },
    decisions: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed'],
      default: 'pending',
    },
    errorMessage: {
      type: String,
      default: null,
    },
    inputType: {
      type: String,
      enum: ['upload', 'paste', 'manual'],
      default: 'manual',
    },
    searchText: {
      type: String,
      index: 'text', 
    },
  },
  {
    timestamps: true,
  }
);

meetingSchema.pre('save', function (next) {
  this.searchText = `${this.title} ${this.summary || ''} ${this.transcript.substring(0, 500)}`.toLowerCase();
  next();
});

meetingSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Meeting', meetingSchema);