import mongoose from 'mongoose';

const InquirySchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
  },
  companyName: {
    type: String,
  },
  subject: {
    type: String,
    required: [true, 'Please specify what you are inquiring about'],
  },
  requirement: {
    type: String,
    required: [true, 'Requirement details are required'],
  },
  status: {
    type: String,
    enum: ['pending', 'resolved'],
    default: 'pending',
  },
}, { timestamps: true });

export default mongoose.models.Inquiry || mongoose.model('Inquiry', InquirySchema);
