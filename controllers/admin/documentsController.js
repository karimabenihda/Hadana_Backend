const { Document, User } = require("../../models");
const { Op } = require("sequelize");

// GET /api/admin/documents
const getAllDocuments = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 15,
      search = "",
      typo,
      verified,
      userId,
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = {};

    if (typo) where.typo = typo;
    if (userId) where.userId = userId;
    if (verified !== undefined) where.verified = verified === "true";

    const { count, rows } = await Document.findAndCountAll({
      where,
      include: [
        {
          model: User,
          attributes: ["id", "firstname", "lastname", "email", "role"],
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
    console.error("getAllDocuments error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/documents/:id
const getDocumentById = async (req, res) => {
  try {
    const doc = await Document.findByPk(req.params.id, {
      include: [{ model: User, attributes: ["id", "firstname", "lastname", "email", "role"] }],
    });

    if (!doc) {
      return res.status(404).json({ success: false, message: "Document non trouvé" });
    }

    return res.status(200).json({ success: true, data: doc });
  } catch (error) {
    console.error("getDocumentById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/admin/documents
const createDocument = async (req, res) => {
  try {
    const { userId, typo, file, verified = false, fraudScore } = req.body;

    if (!userId || !typo || !file) {
      return res.status(400).json({
        success: false,
        message: "userId, typo et file sont obligatoires",
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }

    const doc = await Document.create({ userId, typo, file, verified, fraudScore });

    return res.status(201).json({
      success: true,
      message: "Document créé avec succès",
      data: doc,
    });
  } catch (error) {
    console.error("createDocument error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/admin/documents/:id
const updateDocument = async (req, res) => {
  try {
    const doc = await Document.findByPk(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: "Document non trouvé" });
    }

    await doc.update(req.body);
    return res.status(200).json({
      success: true,
      message: "Document mis à jour",
      data: doc,
    });
  } catch (error) {
    console.error("updateDocument error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/admin/documents/:id
const deleteDocument = async (req, res) => {
  try {
    const doc = await Document.findByPk(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: "Document non trouvé" });
    }

    await doc.destroy();
    return res.status(200).json({ success: true, message: "Document supprimé avec succès" });
  } catch (error) {
    console.error("deleteDocument error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/admin/documents/:id/verify
// Admin manually verifies or rejects a document
const verifyDocument = async (req, res) => {
  try {
    const { verified, fraudScore } = req.body;

    if (verified === undefined) {
      return res.status(400).json({
        success: false,
        message: "Le champ 'verified' (true/false) est requis",
      });
    }

    const doc = await Document.findByPk(req.params.id);
    if (!doc) {
      return res.status(404).json({ success: false, message: "Document non trouvé" });
    }

    await doc.update({
      verified,
      ...(fraudScore !== undefined && { fraudScore }),
    });

    return res.status(200).json({
      success: true,
      message: `Document ${verified ? "vérifié" : "rejeté"} avec succès`,
      data: { id: doc.id, verified: doc.verified, fraudScore: doc.fraudScore },
    });
  } catch (error) {
    console.error("verifyDocument error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/documents/pending
// Documents waiting for admin verification
const getPendingDocuments = async (req, res) => {
  try {
    const docs = await Document.findAll({
      where: { verified: false },
      include: [{ model: User, attributes: ["id", "firstname", "lastname", "email", "role"] }],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ success: true, count: docs.length, data: docs });
  } catch (error) {
    console.error("getPendingDocuments error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllDocuments,
  getDocumentById,
  createDocument,
  updateDocument,
  deleteDocument,
  verifyDocument,
  getPendingDocuments,
};
