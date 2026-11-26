import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema(
  {
    sid: { type: String, required: true },
    tokenHash: { type: String, required: true }, // sha256 of the current refresh secret
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
    lastUsedAt: { type: Date, default: Date.now },
    userAgent: { type: String, maxlength: 200 },
  },
  { _id: false },
);

const adminSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    // Role is assigned server-side only; it is never read from client input.
    role: { type: String, enum: ['super_admin'], default: 'super_admin', immutable: true },
    passwordHash: { type: String, required: true, select: false },
    passwordChangedAt: { type: Date, default: Date.now },
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
    sessions: { type: [sessionSchema], default: [], select: false },
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
  },
  { timestamps: true },
);

adminSchema.methods.isLocked = function isLocked() {
  return Boolean(this.lockUntil && this.lockUntil > new Date());
};

adminSchema.set('toJSON', {
  transform(_doc, ret) {
    delete ret.passwordHash;
    delete ret.sessions;
    delete ret.resetTokenHash;
    delete ret.resetTokenExpires;
    delete ret.failedLoginAttempts;
    delete ret.lockUntil;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.models.Admin || mongoose.model('Admin', adminSchema);
