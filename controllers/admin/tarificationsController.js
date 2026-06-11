const { ClassLevel, Group, Child } = require("../../models");
const { Op } = require("sequelize");

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/tarifications
// List all class levels / pricing tiers
// ─────────────────────────────────────────────────────────────────────────────
const getAllTarifications = async (req, res) => {
  try {
    const { page = 1, limit = 20, search = "" } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = search ? { label: { [Op.like]: `%${search}%` } } : {};

    const { count, rows } = await ClassLevel.findAndCountAll({
      where,
      include: [
        { model: Group, attributes: ["id", "name", "capacity", "status"] },
        { model: Child, attributes: ["id", "status"] },
      ],
      limit: parseInt(limit),
      offset,
      order: [["minAge", "ASC"]],
      distinct: true,
    });

    const data = rows.map((cl) => ({
      ...cl.toJSON(),
      totalGroups: cl.Groups ? cl.Groups.length : 0,
      totalChildren: cl.Children ? cl.Children.length : 0,
      activeChildren: cl.Children
        ? cl.Children.filter((c) => c.status === "active").length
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
    console.error("getAllTarifications error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/tarifications/:id
const getTarificationById = async (req, res) => {
  try {
    const level = await ClassLevel.findByPk(req.params.id, {
      include: [
        { model: Group, attributes: ["id", "name", "capacity", "status"] },
        { model: Child, attributes: ["id", "gender", "status", "enrollmentDate"] },
      ],
    });

    if (!level) {
      return res.status(404).json({ success: false, message: "Niveau de tarification non trouvé" });
    }

    return res.status(200).json({ success: true, data: level });
  } catch (error) {
    console.error("getTarificationById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/admin/tarifications
const createTarification = async (req, res) => {
  try {
    const { label, minAge, maxAge, pricing } = req.body;

    if (!label || minAge === undefined || maxAge === undefined || pricing === undefined) {
      return res.status(400).json({
        success: false,
        message: "label, minAge, maxAge et pricing sont obligatoires",
      });
    }

    if (parseInt(minAge) >= parseInt(maxAge)) {
      return res.status(400).json({
        success: false,
        message: "minAge doit être inférieur à maxAge",
      });
    }

    if (parseFloat(pricing) < 0) {
      return res.status(400).json({ success: false, message: "Le prix doit être positif" });
    }

    // Check for duplicate label
    const existing = await ClassLevel.findOne({ where: { label } });
    if (existing) {
      return res.status(409).json({ success: false, message: "Un niveau avec ce label existe déjà" });
    }

    const level = await ClassLevel.create({ label, minAge, maxAge, pricing });

    return res.status(201).json({
      success: true,
      message: "Tarification créée avec succès",
      data: level,
    });
  } catch (error) {
    console.error("createTarification error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/admin/tarifications/:id
const updateTarification = async (req, res) => {
  try {
    const level = await ClassLevel.findByPk(req.params.id);
    if (!level) {
      return res.status(404).json({ success: false, message: "Niveau de tarification non trouvé" });
    }

    const { label, minAge, maxAge, pricing } = req.body;

    const newMin = minAge !== undefined ? parseInt(minAge) : level.minAge;
    const newMax = maxAge !== undefined ? parseInt(maxAge) : level.maxAge;

    if (newMin >= newMax) {
      return res.status(400).json({ success: false, message: "minAge doit être inférieur à maxAge" });
    }

    await level.update({
      ...(label !== undefined && { label }),
      ...(minAge !== undefined && { minAge }),
      ...(maxAge !== undefined && { maxAge }),
      ...(pricing !== undefined && { pricing }),
    });

    return res.status(200).json({
      success: true,
      message: "Tarification mise à jour avec succès",
      data: level,
    });
  } catch (error) {
    console.error("updateTarification error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/admin/tarifications/:id
const deleteTarification = async (req, res) => {
  try {
    const level = await ClassLevel.findByPk(req.params.id);
    if (!level) {
      return res.status(404).json({ success: false, message: "Niveau de tarification non trouvé" });
    }

    // Block if children are enrolled in this level
    const childCount = await Child.count({ where: { classLevelId: level.id, status: "active" } });
    if (childCount > 0) {
      return res.status(409).json({
        success: false,
        message: `Impossible de supprimer: ${childCount} enfant(s) actif(s) dans ce niveau`,
      });
    }

    await level.destroy();
    return res.status(200).json({ success: true, message: "Tarification supprimée avec succès" });
  } catch (error) {
    console.error("deleteTarification error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllTarifications,
  getTarificationById,
  createTarification,
  updateTarification,
  deleteTarification,
};
