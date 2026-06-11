const { Child, User, Parent, Group, ClassLevel, Payment, Bulletin, Absence } = require("../../models");
const { Op } = require("sequelize");

// ─────────────────────────────────────────────────────────────────────────────
// Archives Enfants = Children with status "inactive" or "archived"
// Provides a read-only history view plus soft-archive / restore actions.
// ─────────────────────────────────────────────────────────────────────────────

// GET /api/admin/archives/enfants
const getArchivedEnfants = async (req, res) => {
  try {
    const { page = 1, limit = 15, search = "" } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = { status: { [Op.in]: ["inactive", "archived"] } };

    const { count, rows } = await Child.findAndCountAll({
      where,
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
        {
          model: Parent,
          include: [{ model: User, attributes: ["firstname", "lastname", "email"] }],
        },
        { model: Group, attributes: ["id", "name"] },
        { model: ClassLevel, attributes: ["id", "label"] },
      ],
      limit: parseInt(limit),
      offset,
      order: [["updatedAt", "DESC"]],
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
    console.error("getArchivedEnfants error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/archives/enfants/:id — full history for a single archived child
const getArchivedEnfantById = async (req, res) => {
  try {
    const child = await Child.findOne({
      where: { id: req.params.id, status: { [Op.in]: ["inactive", "archived"] } },
      include: [
        { model: User, attributes: ["firstname", "lastname", "email"] },
        {
          model: Parent,
          include: [{ model: User, attributes: ["firstname", "lastname", "email"] }],
        },
        { model: Group, attributes: ["id", "name"] },
        { model: ClassLevel, attributes: ["id", "label", "minAge", "maxAge", "pricing"] },
        { model: Payment, attributes: ["id", "amount", "paymentDate", "method", "status"] },
        {
          model: Bulletin,
          include: [{ model: require("../../models").Educator, include: [{ model: User, attributes: ["firstname", "lastname"] }] }],
        },
      ],
    });

    if (!child) {
      return res.status(404).json({
        success: false,
        message: "Enfant archivé non trouvé",
      });
    }

    return res.status(200).json({ success: true, data: child });
  } catch (error) {
    console.error("getArchivedEnfantById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/admin/archives/enfants/:id/archive
// Soft-archive an active child
const archiveEnfant = async (req, res) => {
  try {
    const child = await Child.findByPk(req.params.id);
    if (!child) {
      return res.status(404).json({ success: false, message: "Enfant non trouvé" });
    }

    if (child.status === "archived") {
      return res.status(409).json({ success: false, message: "L'enfant est déjà archivé" });
    }

    await child.update({ status: "archived" });

    return res.status(200).json({
      success: true,
      message: "Enfant archivé avec succès",
      data: { id: child.id, status: child.status },
    });
  } catch (error) {
    console.error("archiveEnfant error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/admin/archives/enfants/:id/restore
// Restore an archived child to active status
const restoreEnfant = async (req, res) => {
  try {
    const child = await Child.findOne({
      where: { id: req.params.id, status: { [Op.in]: ["inactive", "archived"] } },
    });

    if (!child) {
      return res.status(404).json({
        success: false,
        message: "Enfant archivé non trouvé",
      });
    }

    await child.update({ status: "active" });

    return res.status(200).json({
      success: true,
      message: "Enfant restauré avec succès",
      data: { id: child.id, status: child.status },
    });
  } catch (error) {
    console.error("restoreEnfant error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/admin/archives/enfants/:id — permanent hard delete (archived only)
const permanentDeleteEnfant = async (req, res) => {
  try {
    const child = await Child.findOne({
      where: { id: req.params.id, status: { [Op.in]: ["inactive", "archived"] } },
    });

    if (!child) {
      return res.status(404).json({
        success: false,
        message: "Enfant archivé non trouvé. Seuls les enfants archivés peuvent être supprimés définitivement.",
      });
    }

    await child.destroy();

    return res.status(200).json({
      success: true,
      message: "Enfant supprimé définitivement de la base de données",
    });
  } catch (error) {
    console.error("permanentDeleteEnfant error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getArchivedEnfants,
  getArchivedEnfantById,
  archiveEnfant,
  restoreEnfant,
  permanentDeleteEnfant,
};
