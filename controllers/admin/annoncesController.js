const { Message, User } = require("../../models");
const { Op } = require("sequelize");

// ─────────────────────────────────────────────────────────────────────────────
// Annonces = Messages with typo = "annonce" (scoped view of messagesController)
// An "annonce" is a noticeboard-style broadcast from admin to all users.
// ─────────────────────────────────────────────────────────────────────────────

// GET /api/admin/annonces
const getAllAnnonces = async (req, res) => {
  try {
    const { page = 1, limit = 15, search = "", publish } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = { typo: "annonce" };
    if (publish !== undefined) where.publish = publish === "true";
    if (search) {
      where[Op.or] = [
        { titre: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await Message.findAndCountAll({
      where,
      include: [{ model: User, attributes: ["id", "firstname", "lastname"] }],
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
    console.error("getAllAnnonces error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/annonces/:id
const getAnnonceById = async (req, res) => {
  try {
    const annonce = await Message.findOne({
      where: { id: req.params.id, typo: "annonce" },
      include: [{ model: User, attributes: ["id", "firstname", "lastname"] }],
    });

    if (!annonce) {
      return res.status(404).json({ success: false, message: "Annonce non trouvée" });
    }

    return res.status(200).json({ success: true, data: annonce });
  } catch (error) {
    console.error("getAnnonceById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/admin/annonces
const createAnnonce = async (req, res) => {
  try {
    const { titre, description, publish = false, isCollectif = true, image } = req.body;

    if (!titre || !description) {
      return res.status(400).json({
        success: false,
        message: "titre et description sont obligatoires",
      });
    }

    const annonce = await Message.create({
      userId: req.user.id,
      titre,
      description,
      typo: "annonce",
      publish,
      isCollectif,
      image,
    });

    return res.status(201).json({
      success: true,
      message: "Annonce créée avec succès",
      data: annonce,
    });
  } catch (error) {
    console.error("createAnnonce error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/admin/annonces/:id
const updateAnnonce = async (req, res) => {
  try {
    const annonce = await Message.findOne({ where: { id: req.params.id, typo: "annonce" } });
    if (!annonce) {
      return res.status(404).json({ success: false, message: "Annonce non trouvée" });
    }

    // Prevent changing the typo
    const { typo, ...updateData } = req.body;
    await annonce.update(updateData);

    return res.status(200).json({
      success: true,
      message: "Annonce mise à jour",
      data: annonce,
    });
  } catch (error) {
    console.error("updateAnnonce error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/admin/annonces/:id
const deleteAnnonce = async (req, res) => {
  try {
    const annonce = await Message.findOne({ where: { id: req.params.id, typo: "annonce" } });
    if (!annonce) {
      return res.status(404).json({ success: false, message: "Annonce non trouvée" });
    }

    await annonce.destroy();
    return res.status(200).json({ success: true, message: "Annonce supprimée avec succès" });
  } catch (error) {
    console.error("deleteAnnonce error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/admin/annonces/:id/publish
const toggleAnnoncePublish = async (req, res) => {
  try {
    const annonce = await Message.findOne({ where: { id: req.params.id, typo: "annonce" } });
    if (!annonce) {
      return res.status(404).json({ success: false, message: "Annonce non trouvée" });
    }

    await annonce.update({ publish: !annonce.publish });
    return res.status(200).json({
      success: true,
      message: `Annonce ${annonce.publish ? "publiée" : "dépubliée"}`,
      data: { id: annonce.id, publish: annonce.publish },
    });
  } catch (error) {
    console.error("toggleAnnoncePublish error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllAnnonces,
  getAnnonceById,
  createAnnonce,
  updateAnnonce,
  deleteAnnonce,
  toggleAnnoncePublish,
};
