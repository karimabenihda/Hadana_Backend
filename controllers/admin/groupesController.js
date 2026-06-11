const { Group, ClassLevel, Room, Child, Educator, Planning } = require("../../models");
const { Op } = require("sequelize");

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/groupes
// ──────────────────────────────────────────────────────────────────────────────
const getAllGroupes = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "", status, classLevelId } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (status) where.status = status;
    if (classLevelId) where.classLevelId = classLevelId;
    if (search) where.name = { [Op.like]: `%${search}%` };

    const { count, rows } = await Group.findAndCountAll({
      where,
      include: [
        { model: ClassLevel, attributes: ["id", "label", "minAge", "maxAge", "pricing"] },
        { model: Room, attributes: ["id", "intitule", "capacity", "status"] },
        { model: Child, attributes: ["id", "gender", "status"] },
        { model: Educator, through: { attributes: [] } },
      ],
      limit: parseInt(limit),
      offset,
      order: [["createdAt", "DESC"]],
      distinct: true,
    });

    // Enrich with computed occupancy
    const data = rows.map((g) => ({
      ...g.toJSON(),
      enrolled: g.Children ? g.Children.length : 0,
      occupancyRate: g.capacity
        ? Math.round(((g.Children ? g.Children.length : 0) / g.capacity) * 100)
        : 0,
    }));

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
    console.error("getAllGroupes error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/groupes/:id
// ──────────────────────────────────────────────────────────────────────────────
const getGroupeById = async (req, res) => {
  try {
    const group = await Group.findByPk(req.params.id, {
      include: [
        { model: ClassLevel, attributes: ["id", "label", "minAge", "maxAge", "pricing"] },
        { model: Room, attributes: ["id", "intitule", "capacity", "status"] },
        {
          model: Child,
          include: [{ model: require("../../models").User, attributes: ["firstname", "lastname"] }],
        },
        { model: Educator, through: { attributes: [] } },
        { model: Planning, attributes: ["id", "date", "startTime", "endTime"], order: [["date", "ASC"]], limit: 10 },
      ],
    });

    if (!group) {
      return res.status(404).json({ success: false, message: "Groupe non trouvé" });
    }

    return res.status(200).json({ success: true, data: group });
  } catch (error) {
    console.error("getGroupeById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// POST /api/admin/groupes
// ──────────────────────────────────────────────────────────────────────────────
const createGroupe = async (req, res) => {
  try {
    const { name, classLevelId, roomId, capacity, status = "active" } = req.body;

    if (!name || !classLevelId || !capacity) {
      return res.status(400).json({
        success: false,
        message: "name, classLevelId et capacity sont obligatoires",
      });
    }

    // Verify the room is not already fully assigned if provided
    if (roomId) {
      const existingGroup = await Group.findOne({ where: { roomId, status: "active" } });
      if (existingGroup) {
        return res.status(409).json({
          success: false,
          message: "Cette salle est déjà assignée à un groupe actif",
        });
      }
    }

    const group = await Group.create({ name, classLevelId, roomId, capacity, status });

    return res.status(201).json({
      success: true,
      message: "Groupe créé avec succès",
      data: group,
    });
  } catch (error) {
    console.error("createGroupe error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// PUT /api/admin/groupes/:id
// ──────────────────────────────────────────────────────────────────────────────
const updateGroupe = async (req, res) => {
  try {
    const group = await Group.findByPk(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: "Groupe non trouvé" });
    }

    await group.update(req.body);

    return res.status(200).json({
      success: true,
      message: "Groupe mis à jour avec succès",
      data: group,
    });
  } catch (error) {
    console.error("updateGroupe error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// DELETE /api/admin/groupes/:id
// ──────────────────────────────────────────────────────────────────────────────
const deleteGroupe = async (req, res) => {
  try {
    const group = await Group.findByPk(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: "Groupe non trouvé" });
    }

    // Prevent deletion if children are still enrolled
    const enrolledCount = await Child.count({ where: { groupId: group.id, status: "active" } });
    if (enrolledCount > 0) {
      return res.status(409).json({
        success: false,
        message: `Impossible de supprimer: ${enrolledCount} enfant(s) actif(s) dans ce groupe`,
      });
    }

    await group.destroy();

    return res.status(200).json({ success: true, message: "Groupe supprimé avec succès" });
  } catch (error) {
    console.error("deleteGroupe error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// PATCH /api/admin/groupes/:id/status
// ──────────────────────────────────────────────────────────────────────────────
const updateGroupeStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["active", "inactive", "full"];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Statut invalide. Valeurs acceptées: ${allowed.join(", ")}`,
      });
    }

    const group = await Group.findByPk(req.params.id);
    if (!group) {
      return res.status(404).json({ success: false, message: "Groupe non trouvé" });
    }

    await group.update({ status });

    return res.status(200).json({
      success: true,
      message: "Statut du groupe mis à jour",
      data: { id: group.id, status: group.status },
    });
  } catch (error) {
    console.error("updateGroupeStatus error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllGroupes,
  getGroupeById,
  createGroupe,
  updateGroupe,
  deleteGroupe,
  updateGroupeStatus,
};
