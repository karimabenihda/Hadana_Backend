const { Room, Group } = require("../../models");
const { Op } = require("sequelize");

// ─────────────────────────────────────────────────────────────
// GET ALL SALLES
// ─────────────────────────────────────────────────────────────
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
          required: false, // IMPORTANT: prevents join crash
        },
      ],
      limit: parseInt(limit),
      offset,
      order: [["createdAt", "DESC"]],
      distinct: true,
    });

    const data = rows.map((r) => {
      const room = r.toJSON();

      const groups = Array.isArray(room.Groups) ? room.Groups : [];

      const totalEnrolled = groups.reduce((sum, g) => {
        return sum + (g.capacity || 0);
      }, 0);

      return {
        ...room,
        assignedGroups: groups.length,
        totalCapacityUsed: totalEnrolled,
        isAvailable: groups.length === 0,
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
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────
// GET BY ID
// ─────────────────────────────────────────────────────────────
const getSalleById = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id, {
      include: [
        {
          model: Group,
          required: false,
        },
      ],
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Salle non trouvée",
      });
    }

    return res.status(200).json({ success: true, data: room });
  } catch (error) {
    console.error("getSalleById error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────
// CREATE
// ─────────────────────────────────────────────────────────────
const createSalle = async (req, res) => {
  try {
    const { intitule, status = "available", capacity } = req.body;

    if (!intitule || capacity === undefined) {
      return res.status(400).json({
        success: false,
        message: "intitule et capacity sont obligatoires",
      });
    }

    if (Number(capacity) <= 0) {
      return res.status(400).json({
        success: false,
        message: "La capacité doit être > 0",
      });
    }

    const existing = await Room.findOne({ where: { intitule } });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: "Salle déjà existante",
      });
    }

    const room = await Room.create({
      intitule,
      status,
      capacity,
    });

    return res.status(201).json({
      success: true,
      message: "Salle créée",
      data: room,
    });
  } catch (error) {
    console.error("createSalle error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────
// UPDATE
// ─────────────────────────────────────────────────────────────
const updateSalle = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Salle non trouvée",
      });
    }

    const { intitule, status, capacity } = req.body;

    if (capacity !== undefined && Number(capacity) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Capacité invalide",
      });
    }

    await room.update({
      ...(intitule !== undefined ? { intitule } : {}),
      ...(status !== undefined ? { status } : {}),
      ...(capacity !== undefined ? { capacity } : {}),
    });

    return res.status(200).json({
      success: true,
      message: "Salle mise à jour",
      data: room,
    });
  } catch (error) {
    console.error("updateSalle error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────
// DELETE (FIXED SAFE VERSION)
// ─────────────────────────────────────────────────────────────
const deleteSalle = async (req, res) => {
  try {
    const room = await Room.findByPk(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Salle non trouvée",
      });
    }

    const assignedGroup = await Group.findOne({
      where: { roomId: room.id },
    });

    if (assignedGroup) {
      return res.status(409).json({
        success: false,
        message: "Salle utilisée par un groupe",
      });
    }

    await room.destroy();

    return res.status(200).json({
      success: true,
      message: "Salle supprimée",
    });
  } catch (error) {
    console.error("deleteSalle error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────
// UPDATE STATUS
// ─────────────────────────────────────────────────────────────
const updateSalleStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowed = ["available", "occupied", "maintenance", "closed"];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Statut invalide",
      });
    }

    const room = await Room.findByPk(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: "Salle non trouvée",
      });
    }

    await room.update({ status });

    return res.status(200).json({
      success: true,
      message: "Statut mis à jour",
      data: room,
    });
  } catch (error) {
    console.error("updateSalleStatus error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ─────────────────────────────────────────────────────────────
// AVAILABLE ROOMS
// ─────────────────────────────────────────────────────────────
const getAvailableSalles = async (req, res) => {
  try {
    const usedRooms = await Group.findAll({
      attributes: ["roomId"],
      where: { roomId: { [Op.ne]: null } },
      raw: true,
    });

    const usedIds = usedRooms.map((g) => g.roomId);

    const rooms = await Room.findAll({
      where: {
        status: "available",
        id: {
          [Op.notIn]: usedIds.length ? usedIds : [0],
        },
      },
    });

    return res.status(200).json({
      success: true,
      data: rooms,
    });
  } catch (error) {
    console.error("getAvailableSalles error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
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