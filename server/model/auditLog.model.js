import mongoose from 'mongoose';
import config from '../config/app.config.js';

const auditLogSchema = new mongoose.Schema(
  {
    actorType: { type: String, enum: ['admin', 'system', 'anonymous'], default: 'admin' },
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin', default: null },
    action: { type: String, required: true, maxlength: 80, index: true },
    resourceType: { type: String, required: true, maxlength: 60, index: true },
    resourceId: { type: String, maxlength: 80, default: null },
    requestId: { type: String, maxlength: 80, default: null },
    result: { type: String, enum: ['success', 'failure'], required: true },
    statusCode: { type: Number },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} }, // pre-sanitized by audit.service
    createdAt: { type: Date, default: Date.now, immutable: true, index: true },
  },
  { versionKey: false },
);

if (config.retention.auditDays > 0) {
  auditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: config.retention.auditDays * 86400 });
}

// Append-only: any attempt to update or delete through Mongoose is rejected.
const blocked = [
  'updateOne', 'updateMany', 'findOneAndUpdate', 'findOneAndReplace', 'replaceOne',
  'deleteOne', 'deleteMany', 'findOneAndDelete',
];
for (const op of blocked) {
  auditLogSchema.pre(op, function immutableGuard(next) {
    next(new Error('Audit logs are immutable'));
  });
}
auditLogSchema.pre('save', function saveGuard(next) {
  if (!this.isNew) return next(new Error('Audit logs are immutable'));
  return next();
});
auditLogSchema.pre('deleteOne', { document: true, query: false }, function docDeleteGuard(next) {
  next(new Error('Audit logs are immutable'));
});

export default mongoose.models.AuditLog || mongoose.model('AuditLog', auditLogSchema);
