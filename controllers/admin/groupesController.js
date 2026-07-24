const { Group, ClassLevel, Room, Child, Educator, Planning } = require("../../models");
const { Op } = require("sequelize");

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/groupes
// ──────────────────────────────────────────────────────────────────────────────
const getAllGroupes = async (req, res) => {
  try {
    const { page = 1, limit = 50, search = "", status, classLevelId } = req.query;
    const offset = (parseInt(page) - 1) * (parseInt(limit) || 50);

    const where = {};
    if (status && status !== 'all') {
      where.status = status;
    }
    
    if (classLevelId && classLevelId !== 'all') {
      const parsedId = parseInt(classLevelId);
      if (!isNaN(parsedId)) {
        where.classLevelId = parsedId;
      }
    }
    
    if (search) {
      where.name = { [Op.like]: `%${search}%` };
    }

    const { count, rows } = await Group.findAndCountAll({
      where,
      include: [
        { model: ClassLevel, attributes: ["id", "label", "minAge", "maxAge", "pricing"] },
        { model: Room, attributes: ["id", "intitule", "capacity", "status"] },
        { model: Child, attributes: ["id", "gender", "status"] },
        { model: Educator, through: { attributes: [] } },
      ],
      limit: parseInt(limit) || 50,
      offset: offset || 0,
      order: [["createdAt", "DESC"]],
      distinct: true,
    });

    // Enrich with computed occupancy
    const data = rows.map((g) => {
      const children = g.Children || g.enfants || [];
      const plain = g.get({ plain: true });
      return {
        ...plain,
        enrolled: children.length,
        occupancyRate: g.capacity
          ? Math.round((children.length / g.capacity) * 100)
          : 0,
      };
    });

    return res.status(200).json({
      success: true,
      data,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit) || 50,
        totalPages: Math.ceil(count / (parseInt(limit) || 50)),
      },
    });
  } catch (error) {
    console.error("❌ getAllGroupes error:", error);
    return res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
};
// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/groupes/:id
// ──────────────────────────────────────────────────────────────────────────────
const getGroupeById = async (req, res) => {
  try {
    const group = await Group.findByPk(req.params.id, {
      include: [
        {
          model: ClassLevel,
          attributes: ["id", "label", "minAge", "maxAge", "pricing"],
        },
        {
          model: Room,
          attributes: ["id", "intitule", "status", "capacity"],
        },
        {
          model: Child,
          attributes: ["id", "firstName", "lastName", "gender", "status", "birthDate"],
        },
        {
          model: Educator,
          through: { attributes: [] },
        },
        {
          model: Planning,
          attributes: [
            "id",
            "educatorId",
            "groupId",
            "roomId",
            "dayOfWeek",
            "startTime",
            "endTime",
            "activity",
            "status",
          ],
        },
      ],
    });

    if (!group) {
      return res.status(404).json({ success: false, message: "Groupe non trouvé" });
    }

    return res.status(200).json({ success: true, data: group });
  } catch (error) {
    console.error("❌ getGroupeById error:", error);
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
        message: "Les champs nom, niveau et capacité sont obligatoires.",
      });
    }

    const cId = parseInt(classLevelId);
    const rId = roomId ? parseInt(roomId) : null;
    const cap = parseInt(capacity);

    if (isNaN(cId)) return res.status(400).json({ success: false, message: "ID de niveau invalide" });

    const group = await Group.create({ 
      name, 
      classLevelId: cId, 
      roomId: rId, 
      capacity: cap, 
      status 
    });

    return res.status(201).json({
      success: true,
      message: "Groupe créé avec succès",
      data: group,
    });
  } catch (error) {
    console.error("❌ createGroupe error:", error);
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

    const { name, classLevelId, roomId, capacity, status } = req.body;

    const updateData = {
      ...(name !== undefined && { name }),
      ...(classLevelId !== undefined && { classLevelId: parseInt(classLevelId) }),
      ...(roomId !== undefined && { roomId: roomId ? parseInt(roomId) : null }),
      ...(capacity !== undefined && { capacity: parseInt(capacity) }),
      ...(status !== undefined && { status })
    };

    // Remove any NaN values
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined || (typeof updateData[key] === 'number' && isNaN(updateData[key]))) {
        delete updateData[key];
      }
    });

    await group.update(updateData);

    return res.status(200).json({
      success: true,
      message: "Groupe mis à jour avec succès",
      data: group,
    });
  } catch (error) {
    console.error("❌ updateGroupe error:", error);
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

    const enrolledCount = await Child.count({ where: { groupId: group.id, status: "active" } });
    if (enrolledCount > 0) {
      return res.status(409).json({
        success: false,
        message: `Impossible de supprimer : ${enrolledCount} enfant(s) actif(s) dans ce groupe.`,
      });
    }

    await group.destroy();

    return res.status(200).json({ success: true, message: "Groupe supprimé avec succès" });
  } catch (error) {
    console.error("❌ deleteGroupe error:", error);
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
    console.error("❌ updateGroupeStatus error:", error);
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
