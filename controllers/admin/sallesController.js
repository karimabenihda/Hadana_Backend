const { Room, Group } = require("../../models");
const { Op } = require("sequelize");

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/salles
// ──────────────────────────────────────────────────────────────────────────────
const getAllSalles = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "", status } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (status) where.status = status;
    if (search) where.intitule = { [Op.like]: `%${search}%` };

    const { count, rows } = await Room.findAndCountAll({
      where,
      include: [
        {
          model: Group,
          attributes: ["id", "name", "capacity", "status"],
          required: false,
        },
      ],
      limit: parseInt(limit),
      offset,
      order: [["createdAt", "DESC"]],
      distinct: true,
    });

    // Enrich with occupancy data
    const data = rows.map((r) => {
      const room = r.toJSON();
      const totalEnrolled = (room.Groups || []).reduce((sum, g) => {
        return sum + (g.capacity || 0);
      }, 0);
      return {
        ...room,
        assignedGroups: (room.Groups || []).length,
        totalCapacityUsed: totalEnrolled,
        isAvailable: !room.Groups || room.Groups.length === 0,
      };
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
    console.error("getAllSalles error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/salles/:id
// ──────────────────────────────────────────────────────────────────────────────
const getSalleById = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id, {
      include: [
        {
          model: Group,
          attributes: ["id", "name", "capacity", "status"],
        },
      ],
    });

    if (!room) {
      return res.status(404).json({ success: false, message: "Salle non trouvée" });
    }

    return res.status(200).json({ success: true, data: room });
  } catch (error) {
    console.error("getSalleById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// POST /api/admin/salles
// ──────────────────────────────────────────────────────────────────────────────
const createSalle = async (req, res) => {
  try {
    const { intitule, status = "available", capacity } = req.body;

    if (!intitule || !capacity) {
      return res.status(400).json({
        success: false,
        message: "intitule et capacity sont obligatoires",
      });
    }

    if (capacity <= 0) {
      return res.status(400).json({
        success: false,
        message: "La capacité doit être supérieure à 0",
      });
    }

    // Check for duplicate name
    const existing = await Room.findOne({ where: { intitule } });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Une salle avec ce nom existe déjà",
      });
    }

    const room = await Room.create({ intitule, status, capacity });

    return res.status(201).json({
      success: true,
      message: "Salle créée avec succès",
      data: room,
    });
  } catch (error) {
    console.error("createSalle error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// PUT /api/admin/salles/:id
// ──────────────────────────────────────────────────────────────────────────────
const updateSalle = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: "Salle non trouvée" });
    }

    const { intitule, status, capacity } = req.body;

    // Validate capacity if provided
    if (capacity !== undefined && capacity <= 0) {
      return res.status(400).json({
        success: false,
        message: "La capacité doit être supérieure à 0",
      });
    }

    await room.update({
      ...(intitule !== undefined && { intitule }),
      ...(status !== undefined && { status }),
      ...(capacity !== undefined && { capacity }),
    });

    return res.status(200).json({
      success: true,
      message: "Salle mise à jour avec succès",
      data: room,
    });
  } catch (error) {
    console.error("updateSalle error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// DELETE /api/admin/salles/:id
// ──────────────────────────────────────────────────────────────────────────────
const deleteSalle = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: "Salle non trouvée" });
    }

    // Block deletion if a group is using this room
    const assignedGroup = await Group.findOne({ where: { roomId: room.id } });
    if (assignedGroup) {
      return res.status(409).json({
        success: false,
        message: `Impossible de supprimer: la salle est utilisée par le groupe "${assignedGroup.name}"`,
      });
    }

    await room.destroy();

    return res.status(200).json({ success: true, message: "Salle supprimée avec succès" });
  } catch (error) {
    console.error("deleteSalle error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// PATCH /api/admin/salles/:id/status
// ──────────────────────────────────────────────────────────────────────────────
const updateSalleStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowed = ["available", "occupied", "maintenance", "closed"];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Statut invalide. Valeurs acceptées: ${allowed.join(", ")}`,
      });
    }

    const room = await Room.findByPk(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: "Salle non trouvée" });
    }

    await room.update({ status });

    return res.status(200).json({
      success: true,
      message: "Statut de la salle mis à jour",
      data: { id: room.id, status: room.status },
    });
  } catch (error) {
    console.error("updateSalleStatus error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/salles/available
// Returns only rooms that are not assigned to any group
// ──────────────────────────────────────────────────────────────────────────────
const getAvailableSalles = async (req, res) => {
  try {
    // Rooms used by active groups
    const usedRoomIds = await Group.findAll({
      attributes: ["roomId"],
      where: { roomId: { [Op.ne]: null } },
      raw: true,
    });

    const usedIds = usedRoomIds.map((g) => g.roomId);

    const rooms = await Room.findAll({
      where: {
        status: "available",
        id: { [Op.notIn]: usedIds.length ? usedIds : [0] },
      },
    });

    return res.status(200).json({ success: true, data: rooms });
  } catch (error) {
    console.error("getAvailableSalles error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllSalles,
  getSalleById,
  createSalle,
  updateSalle,
  deleteSalle,
  updateSalleStatus,
  getAvailableSalles,
};
