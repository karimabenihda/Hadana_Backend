const { Payment, Invoice, Parent, Child, User } = require("../../models");
const { Op, fn, col, literal } = require("sequelize");

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/paiements
// ─────────────────────────────────────────────────────────────────────────────
const getAllPaiements = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 15,
      search = "",
      status,
      method,
      startDate,
      endDate,
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = {};

    if (status) where.status = status;
    if (method) where.method = method;
    if (startDate || endDate) {
      where.paymentDate = {};
      if (startDate) where.paymentDate[Op.gte] = new Date(startDate);
      if (endDate) where.paymentDate[Op.lte] = new Date(endDate);
    }

    const { count, rows } = await Payment.findAndCountAll({
      where,
      include: [
        { model: Invoice, attributes: ["id", "period", "totalAmount", "status"] },
        {
          model: Parent,
          include: [
            {
              model: User,
              attributes: ["firstname", "lastname", "email"],
              where: search
                ? {
                    [Op.or]: [
                      { firstname: { [Op.like]: `%${search}%` } },
                      { lastname: { [Op.like]: `%${search}%` } },
                    ],
                  }
                : undefined,
              required: !!search,
            },
          ],
        },
        {
          model: Child,
          include: [{ model: User, attributes: ["firstname", "lastname"] }],
        },
      ],
      limit: parseInt(limit),
      offset,
      order: [["paymentDate", "DESC"]],
      distinct: true,
    });

    return res.status(200).json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("getAllPaiements error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/paiements/stats
const getPaiementStats = async (req, res) => {
  try {
    const [totalRevenue, pendingAmount, completedCount, failedCount, monthlyRevenue] =
      await Promise.all([
        Payment.sum("amount"),
        Payment.sum("amount", { where: { status: "pending" } }),
        Payment.count({ where: { status: "completed" } }),
        Payment.count({ where: { status: "failed" } }),
        Payment.findAll({
          attributes: [
            [fn("TO_CHAR", col("paymentDate"), "YYYY-MM"), "month"],
            [fn("SUM", col("amount")), "total"],
            [fn("COUNT", col("id")), "count"],
          ],
          where: {
            paymentDate: {
              [Op.gte]: new Date(new Date().setMonth(new Date().getMonth() - 6)),
            },
          },
          group: [fn("TO_CHAR", col("paymentDate"), "YYYY-MM")],
          order: [[literal("month"), "ASC"]],
          raw: true,
        }),
      ]);

    return res.status(200).json({
      success: true,
      data: {
        totalRevenue: totalRevenue || 0,
        pendingAmount: pendingAmount || 0,
        completedCount,
        failedCount,
        monthlyRevenue,
      },
    });
  } catch (error) {
    console.error("getPaiementStats error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/paiements/:id
const getPaiementById = async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id, {
      include: [
        { model: Invoice },
        { model: Parent, include: [{ model: User, attributes: ["firstname", "lastname", "email"] }] },
        { model: Child, include: [{ model: User, attributes: ["firstname", "lastname"] }] },
      ],
    });

    if (!payment) {
      return res.status(404).json({ success: false, message: "Paiement non trouvé" });
    }

    return res.status(200).json({ success: true, data: payment });
  } catch (error) {
    console.error("getPaiementById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/admin/paiements
const createPaiement = async (req, res) => {
  try {
    const { invoiceId, childId, parentId, amount, paymentDate, method, status = "completed", transactionRef } = req.body;

    if (!invoiceId || !parentId || !amount || !method) {
      return res.status(400).json({
        success: false,
        message: "invoiceId, parentId, amount et method sont obligatoires",
      });
    }

    const invoice = await Invoice.findByPk(invoiceId);
    if (!invoice) {
      return res.status(404).json({ success: false, message: "Facture introuvable" });
    }

    const payment = await Payment.create({
      invoiceId,
      childId,
      parentId,
      amount,
      paymentDate: paymentDate || new Date(),
      method,
      status,
      transactionRef,
    });

    // Update invoice paidAmount and status
    const totalPaid = (parseFloat(invoice.paidAmount) || 0) + parseFloat(amount);
    const newStatus =
      totalPaid >= parseFloat(invoice.totalAmount)
        ? "paid"
        : totalPaid > 0
        ? "partial"
        : "pending";

    await invoice.update({ paidAmount: totalPaid, status: newStatus });

    // ✅ Emit Socket.io event for real-time dashboard update (financials)
    const { io } = require("../../index");
    if (io) {
      io.emit("dashboard_update", { type: "NEW_PAYMENT", amount, invoiceId });
    }

    return res.status(201).json({
      success: true,
      message: "Paiement enregistré avec succès",
      data: payment,
    });
  } catch (error) {
    console.error("createPaiement error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/admin/paiements/:id
const updatePaiement = async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: "Paiement non trouvé" });
    }

    await payment.update(req.body);

    return res.status(200).json({
      success: true,
      message: "Paiement mis à jour",
      data: payment,
    });
  } catch (error) {
    console.error("updatePaiement error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/admin/paiements/:id
const deletePaiement = async (req, res) => {
  try {
    const payment = await Payment.findByPk(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: "Paiement non trouvé" });
    }

    await payment.destroy();
    return res.status(200).json({ success: true, message: "Paiement supprimé avec succès" });
  } catch (error) {
    console.error("deletePaiement error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/admin/paiements/:id/status
const updatePaiementStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["pending", "completed", "failed", "refunded"];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Statut invalide. Valeurs acceptées: ${allowed.join(", ")}`,
      });
    }

    const payment = await Payment.findByPk(req.params.id);
    if (!payment) {
      return res.status(404).json({ success: false, message: "Paiement non trouvé" });
    }

    await payment.update({ status });
    return res.status(200).json({
      success: true,
      message: "Statut du paiement mis à jour",
      data: { id: payment.id, status: payment.status },
    });
  } catch (error) {
    console.error("updatePaiementStatus error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllPaiements,
  getPaiementStats,
  getPaiementById,
  createPaiement,
  updatePaiement,
  deletePaiement,
  updatePaiementStatus,
};
