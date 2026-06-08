const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { CivicReport, calculatePriority, generateReportHash } = require('../models/CivicReport');
const { User } = require('../models/User');
const { createNotification, notifyAuthorityUsers } = require('../models/Notification');
const { authenticate, optionalAuth } = require('../middleware/auth');

const RATE_LIMIT_PER_DAY = 10;

const getAreaDensity = async (lat, lng, radius = 0.02) => {
  const count = await CivicReport.countDocuments({
    'location.lat': { $gte: lat - radius, $lte: lat + radius },
    'location.lng': { $gte: lng - radius, $lte: lng + radius },
    status: { $nin: ['resolved', 'rejected'] }
  });
  return count;
};

// Public transparency dashboard
router.get('/public', async (req, res) => {
  try {
    const reports = await CivicReport.find({ status: { $ne: 'rejected' } })
      .sort({ createdAt: -1 })
      .limit(100)
      .select('-reportHash');

    const stats = {
      total: await CivicReport.countDocuments({ status: { $ne: 'rejected' } }),
      open: await CivicReport.countDocuments({ status: { $in: ['reported', 'verified', 'assigned', 'in_progress', 'escalated'] } }),
      resolved: await CivicReport.countDocuments({ status: 'resolved' }),
      escalated: await CivicReport.countDocuments({ status: 'escalated' }),
      emergency: await CivicReport.countDocuments({ isEmergency: true, status: { $ne: 'resolved' } }),
      byCategory: await CivicReport.aggregate([
        { $match: { status: { $ne: 'rejected' } } },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      byArea: await CivicReport.aggregate([
        { $match: { status: { $ne: 'rejected' }, 'location.area': { $exists: true } } },
        { $group: { _id: '$location.area', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 }
      ]),
      avgResolutionHours: 24
    };

    res.json({ reports, stats });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Heatmap data
router.get('/heatmap', async (req, res) => {
  try {
    const reports = await CivicReport.find({
      status: { $nin: ['rejected', 'resolved'] }
    }).select('location.lat location.lng severity priorityScore category status');

    const heatmap = reports.map((r) => ({
      lat: r.location.lat,
      lng: r.location.lng,
      intensity: r.priorityScore || 5,
      category: r.category,
      status: r.status
    }));

    res.json(heatmap);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Analytics
router.get('/analytics', async (req, res) => {
  try {
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);

    const trend = await CivicReport.aggregate([
      { $match: { createdAt: { $gte: last30Days } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          reported: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    const priorityQueue = await CivicReport.find({
      status: { $in: ['reported', 'verified', 'escalated'] }
    })
      .sort({ priorityScore: -1 })
      .limit(20);

    res.json({ trend, priorityQueue });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create report
router.post('/', optionalAuth, async (req, res) => {
  try {
    const { title, description, category, severity, location, images, isEmergency, reporterName, offlineId } = req.body;

    if (!title || !description || !category || !location?.lat || !location?.lng) {
      return res.status(400).json({ message: 'Title, description, category, and GPS location are required' });
    }

    const reporterId = req.user?.id || null;

    if (reporterId) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayCount = await CivicReport.countDocuments({
        reporterId: new mongoose.Types.ObjectId(reporterId),
        createdAt: { $gte: today }
      });
      if (todayCount >= RATE_LIMIT_PER_DAY) {
        return res.status(429).json({ message: 'Daily report limit reached. Please try again tomorrow.' });
      }
    }

    const reportHash = generateReportHash(location.lat, location.lng, category, reporterId);
    const oneHourAgo = new Date(Date.now() - 3600000);
    const duplicate = await CivicReport.findOne({
      reportHash,
      createdAt: { $gte: oneHourAgo },
      status: { $ne: 'rejected' }
    });
    if (duplicate) {
      return res.status(409).json({ message: 'Similar report already submitted recently at this location.' });
    }

    const areaDensity = await getAreaDensity(location.lat, location.lng);
    const reportData = {
      title,
      description,
      category,
      severity: severity || 'medium',
      location,
      images: images || [],
      isEmergency: !!isEmergency,
      reporterId: reporterId ? new mongoose.Types.ObjectId(reporterId) : undefined,
      reporterName: reporterName || req.user?.email || 'Anonymous Citizen',
      reportHash,
      offlineId,
      status: isEmergency ? 'escalated' : 'reported',
      escalationLevel: isEmergency ? 1 : 0
    };

    reportData.priorityScore = calculatePriority({ ...reportData, createdAt: new Date(), verificationCount: 0 }, areaDensity);

    const report = new CivicReport(reportData);
    await report.save();

    if (isEmergency) {
      await notifyAuthorityUsers(
        User,
        'Emergency Report',
        `Critical issue reported: ${title}`,
        'emergency',
        report._id
      );
    }

    if (reporterId) {
      await createNotification(
        reporterId,
        'Report Submitted',
        `Your report "${title}" has been logged. Track it on the public dashboard.`,
        'report_update',
        report._id,
        '/public'
      );
    }

    res.status(201).json(report);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Sync offline reports
router.post('/sync', optionalAuth, async (req, res) => {
  try {
    const { reports } = req.body;
    if (!Array.isArray(reports)) {
      return res.status(400).json({ message: 'Reports array required' });
    }

    const synced = [];
    for (const r of reports) {
      if (r.offlineId) {
        const existing = await CivicReport.findOne({ offlineId: r.offlineId });
        if (existing) {
          synced.push(existing);
          continue;
        }
      }
      const areaDensity = await getAreaDensity(r.location.lat, r.location.lng);
      const reportData = {
        ...r,
        reporterId: req.user?.id ? new mongoose.Types.ObjectId(req.user.id) : undefined,
        reportHash: generateReportHash(r.location.lat, r.location.lng, r.category, req.user?.id),
        priorityScore: calculatePriority({ ...r, createdAt: new Date(), verificationCount: 0 }, areaDensity)
      };
      const report = await CivicReport.create(reportData);
      synced.push(report);
    }

    res.json({ synced, count: synced.length });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// List reports (role-filtered)
router.get('/', authenticate, async (req, res) => {
  try {
    let filter = { status: { $ne: 'rejected' } };

    if (req.user.role === 'user') {
      filter.reporterId = new mongoose.Types.ObjectId(req.user.id);
    } else if (req.user.role === 'pickup_truck' || req.user.role === 'collection_center') {
      filter.$or = [
        { assignedTo: new mongoose.Types.ObjectId(req.user.id) },
        { status: { $in: ['verified', 'assigned'] }, category: { $in: ['e_waste', 'recyclable_waste', 'garbage_overflow', 'illegal_dumping'] } }
      ];
    }

    const reports = await CivicReport.find(filter).sort({ priorityScore: -1, createdAt: -1 });
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Priority queue
router.get('/priority/queue', authenticate, async (req, res) => {
  try {
    const reports = await CivicReport.find({
      status: { $in: ['reported', 'verified', 'escalated', 'assigned'] }
    }).sort({ priorityScore: -1 }).limit(50);
    res.json(reports);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single report
router.get('/:id', async (req, res) => {
  try {
    const report = await CivicReport.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });
    res.json(report);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Crowdsourced verification
router.post('/:id/verify', optionalAuth, async (req, res) => {
  try {
    const { type, deviceId } = req.body;
    if (!['confirm', 'resolve', 'false_report'].includes(type)) {
      return res.status(400).json({ message: 'Invalid verification type' });
    }

    const report = await CivicReport.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    const userId = req.user?.id;
    const alreadyVerified = report.verifications.some(
      (v) => (userId && v.userId?.toString() === userId) || (deviceId && v.deviceId === deviceId)
    );
    if (alreadyVerified) {
      return res.status(409).json({ message: 'You have already verified this report' });
    }

    report.verifications.push({
      userId: userId ? new mongoose.Types.ObjectId(userId) : undefined,
      deviceId,
      type
    });
    report.verificationCount = report.verifications.filter((v) => v.type === 'confirm').length;

    if (type === 'confirm' && report.status === 'reported') {
      report.status = 'verified';
    }
    if (type === 'resolve' && report.verificationCount >= 2) {
      report.status = 'resolved';
      report.resolvedAt = new Date();
    }
    if (type === 'false_report' && report.verifications.filter((v) => v.type === 'false_report').length >= 3) {
      report.status = 'rejected';
    }

    const areaDensity = await getAreaDensity(report.location.lat, report.location.lng);
    report.priorityScore = calculatePriority(report, areaDensity);
    await report.save();

    if (report.reporterId) {
      await createNotification(
        report.reporterId,
        'Report Verified',
        `Your report "${report.title}" received community verification.`,
        'verification',
        report._id
      );
    }

    res.json(report);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Emergency escalation
router.post('/:id/escalate', authenticate, async (req, res) => {
  try {
    const report = await CivicReport.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    report.escalationLevel = Math.min((report.escalationLevel || 0) + 1, 3);
    report.isEmergency = true;
    report.status = 'escalated';

    const areaDensity = await getAreaDensity(report.location.lat, report.location.lng);
    report.priorityScore = calculatePriority(report, areaDensity);
    await report.save();

    await notifyAuthorityUsers(
      User,
      'Report Escalated',
      `Issue escalated to level ${report.escalationLevel}: ${report.title}`,
      'escalation',
      report._id
    );

    res.json(report);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update status (authority / pickup)
router.patch('/:id/status', authenticate, async (req, res) => {
  try {
    const { status, resolutionNotes, assignedTo, assignedRole } = req.body;
    const allowedRoles = ['authority', 'pickup_truck', 'collection_center'];
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const report = await CivicReport.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    if (status) report.status = status;
    if (resolutionNotes) report.resolutionNotes = resolutionNotes;
    if (assignedTo) report.assignedTo = new mongoose.Types.ObjectId(assignedTo);
    if (assignedRole) report.assignedRole = assignedRole;
    if (status === 'resolved') report.resolvedAt = new Date();

    await report.save();

    if (report.reporterId) {
      await createNotification(
        report.reporterId,
        'Report Updated',
        `Your report "${report.title}" is now: ${status}`,
        'report_update',
        report._id
      );
    }

    if (assignedTo) {
      await createNotification(
        assignedTo,
        'New Assignment',
        `You have been assigned: ${report.title}`,
        'assignment',
        report._id
      );
    }

    res.json(report);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
