import mongoose from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, maxlength: 60 },
    value: { type: mongoose.Schema.Types.Mixed, required: true }, // validated per key by setting.validator
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  },
  { timestamps: true },
);

export default mongoose.models.Setting || mongoose.model('Setting', settingSchema);
