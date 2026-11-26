import mongoose from 'mongoose';

const layoutSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true, immutable: true }, // singleton
    config: { type: mongoose.Schema.Types.Mixed, required: true }, // validated against predefined components
    version: { type: Number, default: 1 },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true },
);

export default mongoose.models.Layout || mongoose.model('Layout', layoutSchema);
