const { User, Child, Parent, Group, ClassLevel } = require("../../models");
const { Op } = require("sequelize");

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/enfants
// List all children with associated parent, group and class level info
// ──────────────────────────────────────────────────────────────────────────────
const getAllEnfants = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      status,
      groupId,
      classLevelId,
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (status) where.status = status;
    if (groupId) where.groupId = groupId;
    if (classLevelId) where.classLevelId = classLevelId;

    const includeUser = {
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
    };

    const { count, rows } = await Child.findAndCountAll({
      where,
      include: [
        includeUser,
        { model: Parent, include: [{ model: User, attributes: ["firstname", "lastname", "email"] }] },
        { model: Group, attributes: ["id", "name"] },
        { model: ClassLevel, attributes: ["id", "label", "minAge", "maxAge", "pricing"] },
      ],
      limit: parseInt(limit),
      offset,
      order: [["createdAt", "DESC"]],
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
    console.error("getAllEnfants error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/enfants/:id
// ──────────────────────────────────────────────────────────────────────────────
const getEnfantById = async (req, res) => {
  try {
    const child = await Child.findByPk(req.params.id, {
      include: [
        { model: User, attributes: ["firstname", "lastname", "email"] },
        {
          model: Parent,
          include: [
            { model: User, attributes: ["firstname", "lastname", "email"] },
          ],
        },
        { model: Group, attributes: ["id", "name", "capacity"] },
        { model: ClassLevel, attributes: ["id", "label", "minAge", "maxAge", "pricing"] },
      ],
    });

    if (!child) {
      return res.status(404).json({ success: false, message: "Enfant non trouvé" });
    }

    return res.status(200).json({ success: true, data: child });
  } catch (error) {
    console.error("getEnfantById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// POST /api/admin/enfants
// Create a new child (the linked User account must already exist)
// ──────────────────────────────────────────────────────────────────────────────
const createEnfant = async (req, res) => {
  try {
    const {
      userId,
      parentId,
      groupId,
      classLevelId,
      birthDate,
      gender,
      enrollmentDate,
      status = "active",
      allergy = false,
      allergyDetails,
      specialNeeds = false,
      specialNeedsDetails,
      medicalNotes,
      doctorContact,
      image,
    } = req.body;

    if (!userId || !parentId) {
      return res.status(400).json({
        success: false,
        message: "userId et parentId sont obligatoires",
      });
    }

    // Verify user exists
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }

    const child = await Child.create({
      userId,
      parentId,
      groupId,
      classLevelId,
      birthDate,
      gender,
      enrollmentDate,
      status,
      allergy,
      allergyDetails,
      specialNeeds,
      specialNeedsDetails,
      medicalNotes,
      doctorContact,
      image,
    });

    return res.status(201).json({
      success: true,
      message: "Enfant créé avec succès",
      data: child,
    });
  } catch (error) {
    console.error("createEnfant error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// PUT /api/admin/enfants/:id
// ──────────────────────────────────────────────────────────────────────────────
const updateEnfant = async (req, res) => {
  try {
    const child = await Child.findByPk(req.params.id);
    if (!child) {
      return res.status(404).json({ success: false, message: "Enfant non trouvé" });
    }

    await child.update(req.body);

    return res.status(200).json({
      success: true,
      message: "Enfant mis à jour avec succès",
      data: child,
    });
  } catch (error) {
    console.error("updateEnfant error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// DELETE /api/admin/enfants/:id
// ──────────────────────────────────────────────────────────────────────────────
const deleteEnfant = async (req, res) => {
  try {
    const child = await Child.findByPk(req.params.id);
    if (!child) {
      return res.status(404).json({ success: false, message: "Enfant non trouvé" });
    }

    await child.destroy();

    return res.status(200).json({
      success: true,
      message: "Enfant supprimé avec succès",
    });
  } catch (error) {
    console.error("deleteEnfant error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// PATCH /api/admin/enfants/:id/status
// Quick status toggle (active / inactive / suspended)
// ──────────────────────────────────────────────────────────────────────────────
const updateEnfantStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["active", "inactive", "suspended"];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Statut invalide. Valeurs acceptées: ${allowed.join(", ")}`,
      });
    }

    const child = await Child.findByPk(req.params.id);
    if (!child) {
      return res.status(404).json({ success: false, message: "Enfant non trouvé" });
    }

    await child.update({ status });

    return res.status(200).json({
      success: true,
      message: "Statut mis à jour",
      data: { id: child.id, status: child.status },
    });
  } catch (error) {
    console.error("updateEnfantStatus error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllEnfants,
  getEnfantById,
  createEnfant,
  updateEnfant,
  deleteEnfant,
  updateEnfantStatus,
};
