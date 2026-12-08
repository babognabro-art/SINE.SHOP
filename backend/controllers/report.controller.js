const mongoose = require('mongoose');
const Report = require('../models/Report');
const Product = require('../models/Product');
const Review = require('../models/Review');
const Message = require('../models/Message');
const NotificationService = require('../services/notification.service');
const { sendSuccess, sendCreated } = require('../utils/ApiResponse');
const { asyncHandler } = require('../utils/asyncHandler');
const { BadRequestError, NotFoundError } = require('../utils/ApiError');

// POST /api/reports — n'importe quel utilisateur connecté peut signaler
const createReport = asyncHandler(async (req, res) => {
  const { targetType, targetId, reason, details } = req.body;

  if (!targetType || !targetId || !reason) {
    throw new BadRequestError('targetType, targetId and reason are required');
  }
  if (!['message', 'product', 'user', 'review'].includes(targetType)) {
    throw new BadRequestError('Invalid targetType');
  }

  const report = await Report.create({
    reportedBy: req.user.id,
    targetType,
    targetId,
    reason,
    details,
  });

  sendCreated(res, report, 'Report submitted successfully');
});

// GET /api/reports — réservé à support/moderator/admin/superadmin
const getAllReports = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = status ? { status } : {};
  const reports = await Report.find(filter)
    .populate('reportedBy', 'firstName lastName email role')
    .populate('reviewedBy', 'firstName lastName')
    .sort({ createdAt: -1 });

  sendSuccess(res, reports, 'Reports retrieved');
});

// PUT /api/reports/:id/review — réservé à support/moderator/admin/superadmin
// Retire le contenu signalé (produit masqué, avis rejeté, message effacé).
// Les comptes utilisateurs passent par les demandes d'action sur compte
// (suspension/bannissement validés par un administrateur), pas par ici.
async function removeReportedContent(report, note, moderatorId) {
  const reason = note || 'Contenu retiré à la suite d\'un signalement';
  if (!mongoose.isValidObjectId(report.targetId)) return 'identifiant invalide';
  if (report.targetType === 'product') {
    const product = await Product.findById(report.targetId);
    if (!product) return 'introuvable';
    product.isAvailable = false;
    product.removedByModeration = true;
    product.moderationNote = reason;
    await product.save();
    try {
      await NotificationService.send({
        userId: product.seller,
        type: 'system',
        title: `Produit retiré : ${product.name}`,
        message: `Votre produit a été retiré par la modération. Motif : ${reason}. Contactez le support pour le faire réexaminer.`,
        data: { productId: product._id, link: '/vendeur?section=produits' },
        priority: 'high',
        channels: ['in_app', 'push', 'email'],
      });
    } catch (e) { /* notification non bloquante */ }
    return 'produit retiré';
  }
  if (report.targetType === 'review') {
    const review = await Review.findById(report.targetId);
    if (!review) return 'introuvable';
    review.status = 'rejected';
    await review.save();
    return 'avis masqué';
  }
  if (report.targetType === 'message') {
    const message = await Message.findById(report.targetId);
    if (!message) return 'introuvable';
    message.content = '[Message retiré par la modération]';
    message.attachments = [];
    message.type = 'text';
    if (message.metadata) message.metadata.set('moderatedBy', String(moderatorId));
    await message.save();
    return 'message effacé';
  }
  return 'aucune action sur ce type de contenu';
}

const reviewReport = asyncHandler(async (req, res) => {
  const { status, resolutionNote, removeContent } = req.body;

  if (!['reviewed', 'dismissed'].includes(status)) {
    throw new BadRequestError('Status must be "reviewed" or "dismissed"');
  }

  const report = await Report.findById(req.params.id);
  if (!report) {
    throw new NotFoundError('Report not found');
  }

  let contentAction = null;
  if (status === 'reviewed' && removeContent) {
    contentAction = await removeReportedContent(report, resolutionNote, req.user.id);
  }

  report.status = status;
  report.resolutionNote = [resolutionNote, contentAction && `(${contentAction})`].filter(Boolean).join(' ');
  report.reviewedBy = req.user.id;
  report.reviewedAt = new Date();
  await report.save();

  sendSuccess(res, report, 'Report reviewed');
});

module.exports = {
  createReport,
  getAllReports,
  reviewReport,
};
