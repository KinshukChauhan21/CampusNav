import mongoose from 'mongoose';

const visitorSchema = new mongoose.Schema(
  {
    passId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    purpose: {
      type: String,
      required: true,
      enum: [
        'Admission Inquiry',
        'Student / Parent Visit',
        'ERP / Fee Counter',
        'Registrar / Admin Office',
        'Director / Management Office',
        'Central Library',
        'Recruiter / Placement Drive',
        'Conference / Event / Workshop',
        'Examination Center',
        'General Visitor / Other',
      ],
      default: 'Admission Inquiry',
    },
    destinationBlock: {
      type: String,
      required: true,
      default: 'D-BLOCK',
    },
    destinationName: {
      type: String,
      default: 'Academic Block D (Admission / ERP)',
    },
    checkInTime: {
      type: Date,
      default: Date.now,
    },
    validUntil: {
      type: Date,
      default: () => new Date(Date.now() + 12 * 60 * 60 * 1000), // 12 Hours Validity
    },
    status: {
      type: String,
      enum: ['Checked-In', 'Completed', 'Expired'],
      default: 'Checked-In',
    },
  },
  {
    timestamps: true,
  }
);

const Visitor = mongoose.model('Visitor', visitorSchema);
export default Visitor;
