const { Invoice, Payment, Parent, Child, ClassLevel, User } = require("../../models");
const { Op, fn, col, literal } = require("sequelize");

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/factures
// ─────────────────────────────────────────────────────────────────────────────
const getAllFactures = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 15,
      search = "",
      status,
      period,
      startDate,
      endDate,
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = {};

    if (status) where.status = status;
    if (period) where.period = { [Op.like]: `%${period}%` };
    if (startDate || endDate) {
      where.issueDate = {};
      if (startDate) where.issueDate[Op.gte] = new Date(startDate);
      if (endDate) where.issueDate[Op.lte] = new Date(endDate);
    }

    const { count, rows } = await Invoice.findAndCountAll({
      where,
      include: [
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
        { model: ClassLevel, attributes: ["label", "pricing"] },
        { model: Payment, attributes: ["id", "amount", "paymentDate", "method", "status"] },
      ],
      limit: parseInt(limit),
      offset,
      order: [["issueDate", "DESC"]],
      distinct: true,
    });

    // Flag overdue invoices
    const now = new Date();
    const data = rows.map((inv) => {
      const invoice = inv.toJSON();
      invoice.isOverdue =
        invoice.status !== "paid" &&
        invoice.dueDate &&
        new Date(invoice.dueDate) < now;
      invoice.balance =
        parseFloat(invoice.totalAmount || 0) - parseFloat(invoice.paidAmount || 0);
      return invoice;
    });

    return res.status(200).json({
      success: true,
      data,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("getAllFactures error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/factures/stats
const getFactureStats = async (req, res) => {
  try {
    const now = new Date();
    const [total, paid, pending, overdue, totalRevenue, pendingRevenue] = await Promise.all([
      Invoice.count(),
      Invoice.count({ where: { status: "paid" } }),
      Invoice.count({ where: { status: "pending" } }),
      Invoice.count({
        where: {
          status: { [Op.ne]: "paid" },
          dueDate: { [Op.lt]: now },
        },
      }),
      Invoice.sum("paidAmount"),
      Invoice.sum("totalAmount", { where: { status: { [Op.ne]: "paid" } } }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        total,
        paid,
        pending,
        overdue,
        totalRevenue: totalRevenue || 0,
        pendingRevenue: pendingRevenue || 0,
      },
    });
  } catch (error) {
    console.error("getFactureStats error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/factures/:id
const getFactureById = async (req, res) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id, {
      include: [
        { model: Parent, include: [{ model: User, attributes: ["firstname", "lastname", "email"] }] },
        { model: Child, include: [{ model: User, attributes: ["firstname", "lastname"] }] },
        { model: ClassLevel, attributes: ["label", "minAge", "maxAge", "pricing"] },
        { model: Payment },
      ],
    });

    if (!invoice) {
      return res.status(404).json({ success: false, message: "Facture non trouvée" });
    }

    return res.status(200).json({ success: true, data: invoice });
  } catch (error) {
    console.error("getFactureById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/admin/factures
const createFacture = async (req, res) => {
  try {
    const {
      childId,
      parentId,
      classLevelId,
      issueDate,
      dueDate,
      period,
      totalAmount,
      paidAmount = 0,
      status = "pending",
      tariffType,
    } = req.body;

    if (!childId || !parentId || !classLevelId || !totalAmount || !period) {
      return res.status(400).json({
        success: false,
        message: "childId, parentId, classLevelId, totalAmount et period sont obligatoires",
      });
    }

    const invoice = await Invoice.create({
      childId,
      parentId,
      classLevelId,
      issueDate: issueDate || new Date(),
      dueDate,
      period,
      totalAmount,
      paidAmount,
      status,
      tariffType,
    });

    return res.status(201).json({
      success: true,
      message: "Facture créée avec succès",
      data: invoice,
    });
  } catch (error) {
    console.error("createFacture error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/admin/factures/:id
const updateFacture = async (req, res) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id);
    if (!invoice) {
      return res.status(404).json({ success: false, message: "Facture non trouvée" });
    }

    await invoice.update(req.body);

    return res.status(200).json({
      success: true,
      message: "Facture mise à jour avec succès",
      data: invoice,
    });
  } catch (error) {
    console.error("updateFacture error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/admin/factures/:id
const deleteFacture = async (req, res) => {
  try {
    const invoice = await Invoice.findByPk(req.params.id);
    if (!invoice) {
      return res.status(404).json({ success: false, message: "Facture non trouvée" });
    }

    // Block deletion of paid invoices
    if (invoice.status === "paid") {
      return res.status(409).json({
        success: false,
        message: "Impossible de supprimer une facture déjà payée",
      });
    }

    await invoice.destroy();
    return res.status(200).json({ success: true, message: "Facture supprimée avec succès" });
  } catch (error) {
    console.error("deleteFacture error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/admin/factures/:id/status
const updateFactureStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["pending", "partial", "paid", "overdue", "cancelled"];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Statut invalide. Valeurs acceptées: ${allowed.join(", ")}`,
      });
    }

    const invoice = await Invoice.findByPk(req.params.id);
    if (!invoice) {
      return res.status(404).json({ success: false, message: "Facture non trouvée" });
    }

    await invoice.update({ status });
    return res.status(200).json({
      success: true,
      message: "Statut de la facture mis à jour",
      data: { id: invoice.id, status: invoice.status },
    });
  } catch (error) {
    console.error("updateFactureStatus error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/factures/overdue
// Returns all overdue invoices
const getOverdueFactures = async (req, res) => {
  try {
    const overdue = await Invoice.findAll({
      where: {
        status: { [Op.ne]: "paid" },
        dueDate: { [Op.lt]: new Date() },
      },
      include: [
        { model: Parent, include: [{ model: User, attributes: ["firstname", "lastname", "email"] }] },
        { model: Child, include: [{ model: User, attributes: ["firstname", "lastname"] }] },
      ],
      order: [["dueDate", "ASC"]],
    });

    return res.status(200).json({ success: true, count: overdue.length, data: overdue });
  } catch (error) {
    console.error("getOverdueFactures error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllFactures,
  getFactureStats,
  getFactureById,
  createFacture,
  updateFacture,
  deleteFacture,
  updateFactureStatus,
  getOverdueFactures,
};
