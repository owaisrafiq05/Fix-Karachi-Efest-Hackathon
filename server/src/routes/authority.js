const express = require('express');
const router = express.Router();
const { CivicReport } = require('../models/CivicReport');
const { User } = require('../models/User');
const { createNotification } = require('../models/Notification');
const { authenticate, requireRole } = require('../middleware/auth');

router.use(authenticate);
router.use(requireRole('authority'));

router.get('/dashboard', async (req, res) => {
  try {
    const stats = {
      pending: await CivicReport.countDocuments({ status: { $in: ['reported', 'verified'] } }),
      inProgress: await CivicReport.countDocuments({ status: { $in: ['assigned', 'in_progress'] } }),
      escalated: await CivicReport.countDocuments({ status: 'escalated' }),
      resolvedToday: await CivicReport.countDocuments({
        status: 'resolved',
        resolvedAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
      }),
      rejected: await CivicReport.countDocuments({ status: 'rejected' }),
      emergency: await CivicReport.countDocuments({ isEmergency: true, status: { $ne: 'resolved' } })
    };

    const priorityQueue = await CivicReport.find({
      status: { $in: ['reported', 'verified', 'escalated', 'assigned', 'in_progress'] }
    }).sort({ priorityScore: -1 }).limit(30);

    res.json({ stats, priorityQueue });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/assignees', async (req, res) => {
  try {
    const trucks = await User.find({ role: 'pickup_truck' }).select('name email _id');
    const centers = await User.find({ role: 'collection_center' }).select('name email _id');
    res.json({ trucks, centers });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.post('/reports/:id/assign', async (req, res) => {
  try {
    const { assigneeId, assigneeRole } = req.body;
    const report = await CivicReport.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    report.assignedTo = assigneeId;
    report.assignedRole = assigneeRole;
    report.status = 'assigned';
    await report.save();

    await createNotification(
      assigneeId,
      'New Civic Assignment',
      `Assigned: ${report.title} in ${report.location.area || 'Karachi'}`,
      'assignment',
      report._id
    );

    if (report.reporterId) {
      await createNotification(
        report.reporterId,
        'Pickup Assigned',
        `Authority assigned a team to your report: ${report.title}`,
        'report_update',
        report._id
      );
    }

    res.json(report);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.post('/reports/:id/resolve', async (req, res) => {
  try {
    const { resolutionNotes } = req.body;
    const report = await CivicReport.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    report.status = 'resolved';
    report.resolvedAt = new Date();
    report.resolutionNotes = resolutionNotes || 'Resolved by Karachi authority';
    await report.save();

    if (report.reporterId) {
      await createNotification(
        report.reporterId,
        'Issue Resolved',
        `Your report "${report.title}" has been resolved.`,
        'resolution',
        report._id
      );
    }

    res.json(report);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.post('/reports/:id/reject', async (req, res) => {
  try {
    const { reason } = req.body;
    const report = await CivicReport.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    report.status = 'rejected';
    report.resolutionNotes = reason || 'Marked as spam/false report';
    await report.save();

    res.json(report);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
