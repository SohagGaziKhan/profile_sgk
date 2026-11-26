import mongoose from 'mongoose';

const themeSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true, immutable: true }, // singleton
    config: { type: mongoose.Schema.Types.Mixed, required: true }, // validated by theme.validator before save
    version: { type: Number, default: 1 },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    // Capped history of previous configs (see theme.service HISTORY_LIMIT)
    history: {
      type: [
        new mongoose.Schema(
          {
            version: Number,
            config: mongoose.Schema.Types.Mixed,
            changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
            changedAt: { type: Date, default: Date.now },
            reason: { type: String, maxlength: 100 },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
  },
  { timestamps: true },
);

export default mongoose.models.Theme || mongoose.model('Theme', themeSchema);
