import mongoose from 'mongoose';

const SubcategorySchema = new mongoose.Schema({
  parentCategory: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: [true, 'Parent category is required'],
  },
  name: {
    type: String,
    required: [true, 'Subcategory name is required'],
    trim: true,
  },
  slug: {
    type: String,
    required: [true, 'Slug is required'],
    unique: true,
  },
  description: {
    type: String,
    trim: true,
  },
  image: {
    url: String,
    public_id: String,
  },
}, { timestamps: true });

export default mongoose.models.Subcategory || mongoose.model('Subcategory', SubcategorySchema);
