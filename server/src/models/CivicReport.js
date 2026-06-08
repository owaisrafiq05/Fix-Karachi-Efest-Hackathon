const mongoose = require('mongoose');
const { ObjectId } = mongoose.Types;

const verificationSchema = new mongoose.Schema({
  userId: { type: ObjectId, ref: 'User' },
  deviceId: String,
  type: { type: String, enum: ['confirm', 'resolve', 'false_report'], required: true },
  timestamp: { type: Date, default: Date.now }
});

const civicReportSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: [
      'garbage_overflow',
      'illegal_dumping',
      'e_waste',
      'sewerage_leak',
      'pothole',
      'broken_streetlight',
      'recyclable_waste',
      'other'
    ],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    address: String,
    area: String
  },
  images: [String],
  status: {
    type: String,
    enum: ['reported', 'verified', 'assigned', 'in_progress', 'resolved', 'escalated', 'rejected'],
    default: 'reported'
  },
  priorityScore: { type: Number, default: 0 },
  reporterId: { type: ObjectId, ref: 'User' },
  reporterName: String,
  assignedTo: { type: ObjectId, ref: 'User' },
  assignedRole: { type: String, enum: ['pickup_truck', 'collection_center', 'authority'] },
  verifications: [verificationSchema],
  verificationCount: { type: Number, default: 0 },
  escalationLevel: { type: Number, default: 0 },
  isEmergency: { type: Boolean, default: false },
  reportHash: { type: String, index: true },
  scrapId: { type: ObjectId, ref: 'Scrap' },
  resolvedAt: Date,
  resolutionNotes: String,
  offlineId: String
}, { timestamps: true });

civicReportSchema.index({ 'location.lat': 1, 'location.lng': 1 });
civicReportSchema.index({ status: 1, priorityScore: -1 });
civicReportSchema.index({ createdAt: -1 });

const CivicReport = mongoose.model('CivicReport', civicReportSchema);

const calculatePriority = (report, areaDensity = 0) => {
  const severityMap = { low: 1, medium: 3, high: 6, critical: 10 };
  let score = severityMap[report.severity] || 3;
  score += (report.verificationCount || 0) * 2;
  if (report.isEmergency) score += 15;
  score += (report.escalationLevel || 0) * 5;
  score += areaDensity * 3;
  const ageHours = (Date.now() - new Date(report.createdAt).getTime()) / 3600000;
  if (ageHours > 48) score += 5;
  if (ageHours > 168) score += 8;
  return Math.round(score);
};

const generateReportHash = (lat, lng, category, reporterId) => {
  const roundedLat = Math.round(lat * 1000) / 1000;
  const roundedLng = Math.round(lng * 1000) / 1000;
  return `${roundedLat}_${roundedLng}_${category}_${reporterId || 'anon'}`;
};

const seedCivicReports = [
  {
    title: 'Garbage overflow near Saddar market',
    description: 'Large pile of uncollected waste blocking the sidewalk for 3 days.',
    category: 'garbage_overflow',
    severity: 'high',
    location: { lat: 24.8600, lng: 67.0275, address: 'Saddar, Karachi', area: 'Saddar' },
    status: 'verified',
    verificationCount: 4,
    priorityScore: 18,
    reporterName: 'Citizen Reporter',
    isEmergency: false,
    escalationLevel: 0
  },
  {
    title: 'Illegal dumping in Clifton',
    description: 'Construction debris dumped on empty plot near Sea View.',
    category: 'illegal_dumping',
    severity: 'medium',
    location: { lat: 24.8138, lng: 67.0279, address: 'Clifton Block 5', area: 'Clifton' },
    status: 'assigned',
    verificationCount: 2,
    priorityScore: 12,
    reporterName: 'Area Resident',
    isEmergency: false,
    escalationLevel: 0
  },
  {
    title: 'E-waste pile in North Nazimabad',
    description: 'Discarded electronics and batteries near school zone.',
    category: 'e_waste',
    severity: 'critical',
    location: { lat: 24.9333, lng: 67.0500, address: 'North Nazimabad Block B', area: 'North Nazimabad' },
    status: 'escalated',
    verificationCount: 6,
    priorityScore: 28,
    reporterName: 'School Admin',
    isEmergency: true,
    escalationLevel: 2
  },
  {
    title: 'Sewerage leakage on main road',
    description: 'Open sewer water flooding the street after rain.',
    category: 'sewerage_leak',
    severity: 'high',
    location: { lat: 24.9177, lng: 67.0997, address: 'Gulshan-e-Iqbal', area: 'Gulshan' },
    status: 'in_progress',
    verificationCount: 5,
    priorityScore: 22,
    reporterName: 'Shop Owner',
    isEmergency: true,
    escalationLevel: 1
  },
  {
    title: 'Resolved: Waste cleared in DHA',
    description: 'Previously reported garbage heap has been cleared.',
    category: 'garbage_overflow',
    severity: 'low',
    location: { lat: 24.8138, lng: 67.0645, address: 'DHA Phase 5', area: 'DHA' },
    status: 'resolved',
    verificationCount: 3,
    priorityScore: 0,
    reporterName: 'DHA Resident',
    resolvedAt: new Date()
  }
];

const seedCivicData = async () => {
  const count = await CivicReport.countDocuments();
  if (count === 0) {
    await CivicReport.insertMany(seedCivicReports);
    console.log('Seeded civic reports');
  }
};

module.exports = { CivicReport, calculatePriority, generateReportHash, seedCivicData };
