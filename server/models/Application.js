import mongoose from 'mongoose';

export const STATUSES = ['Applied', 'Interview', 'Rejected', 'Selected'];

const resumeSchema = new mongoose.Schema(
  { originalName: String, storedName: String, mimeType: String, size: Number, uploadedAt: Date },
  { _id: false }
);

const applicationSchema = new mongoose.Schema(
  {
    // Owner of the record. Every query filters on this.
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    companyName: { type: String, required: [true, 'Company name is required'], trim: true, maxlength: 100 },
    jobRole: { type: String, required: [true, 'Job role is required'], trim: true, maxlength: 100 },
    location: { type: String, trim: true, maxlength: 100, default: '' },
    appliedDate: { type: Date, required: [true, 'Applied date is required'] },
    status: { type: String, enum: { values: STATUSES, message: 'Invalid status' }, default: 'Applied' },
    jobUrl: {
      type: String, trim: true, maxlength: 500, default: '',
      // Only http(s): stops "javascript:" links from being saved.
      match: [/^$|^https?:\/\//i, 'Job URL must start with http:// or https://'],
    },
    notes: { type: String, maxlength: 2000, default: '' },
    resume: { type: resumeSchema, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('Application', applicationSchema);
