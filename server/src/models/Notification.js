const mongoose = require('mongoose');
const { ObjectId } = mongoose.Types;

const notificationSchema = new mongoose.Schema({
  userId: { type: ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: {
    type: String,
    enum: ['report_update', 'assignment', 'escalation', 'verification', 'resolution', 'emergency', 'system'],
    default: 'system'
  },
  relatedReportId: { type: ObjectId, ref: 'CivicReport' },
  read: { type: Boolean, default: false },
  link: String
}, { timestamps: true });

notificationSchema.index({ userId: 1, read: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', notificationSchema);

const createNotification = async (userId, title, message, type = 'system', relatedReportId = null, link = null) => {
  if (!userId) return null;
  return Notification.create({ userId, title, message, type, relatedReportId, link });
};

const notifyAuthorityUsers = async (User, title, message, type, relatedReportId) => {
  const authorities = await User.find({ role: 'authority' });
  await Promise.all(
    authorities.map((u) => createNotification(u._id, title, message, type, relatedReportId, '/authority/dashboard'))
  );
};

module.exports = { Notification, createNotification, notifyAuthorityUsers };
