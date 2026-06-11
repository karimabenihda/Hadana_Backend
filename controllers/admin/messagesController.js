const { Message, User } = require("../../models");
const { Op } = require("sequelize");

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/messages
// ─────────────────────────────────────────────────────────────────────────────
const getAllMessages = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 15,
      search = "",
      typo,
      publish,
      isCollectif,
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = {};

    if (typo) where.typo = typo;
    if (publish !== undefined) where.publish = publish === "true";
    if (isCollectif !== undefined) where.isCollectif = isCollectif === "true";
    if (search) {
      where[Op.or] = [
        { titre: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } },
      ];
    }

    const { count, rows } = await Message.findAndCountAll({
      where,
      include: [{ model: User, attributes: ["id", "firstname", "lastname", "role"] }],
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
    console.error("getAllMessages error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/messages/:id
const getMessageById = async (req, res) => {
  try {
    const message = await Message.findByPk(req.params.id, {
      include: [{ model: User, attributes: ["id", "firstname", "lastname", "role", "email"] }],
    });

    if (!message) {
      return res.status(404).json({ success: false, message: "Message non trouvé" });
    }

    return res.status(200).json({ success: true, data: message });
  } catch (error) {
    console.error("getMessageById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/admin/messages
const createMessage = async (req, res) => {
  try {
    const {
      userId,
      titre,
      description,
      typo,
      publish = false,
      isCollectif = false,
      image,
    } = req.body;

    if (!titre || !description || !typo) {
      return res.status(400).json({
        success: false,
        message: "titre, description et typo sont obligatoires",
      });
    }

    // Use the authenticated admin as sender if userId not specified
    const senderId = userId || req.user.id;

    const message = await Message.create({
      userId: senderId,
      titre,
      description,
      typo,
      publish,
      isCollectif,
      image,
    });

    return res.status(201).json({
      success: true,
      message: "Message créé avec succès",
      data: message,
    });
  } catch (error) {
    console.error("createMessage error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/admin/messages/:id
const updateMessage = async (req, res) => {
  try {
    const msg = await Message.findByPk(req.params.id);
    if (!msg) {
      return res.status(404).json({ success: false, message: "Message non trouvé" });
    }

    await msg.update(req.body);

    return res.status(200).json({
      success: true,
      message: "Message mis à jour",
      data: msg,
    });
  } catch (error) {
    console.error("updateMessage error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/admin/messages/:id
const deleteMessage = async (req, res) => {
  try {
    const msg = await Message.findByPk(req.params.id);
    if (!msg) {
      return res.status(404).json({ success: false, message: "Message non trouvé" });
    }

    await msg.destroy();
    return res.status(200).json({ success: true, message: "Message supprimé avec succès" });
  } catch (error) {
    console.error("deleteMessage error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/admin/messages/:id/publish
// Toggle publish status
const togglePublish = async (req, res) => {
  try {
    const msg = await Message.findByPk(req.params.id);
    if (!msg) {
      return res.status(404).json({ success: false, message: "Message non trouvé" });
    }

    await msg.update({ publish: !msg.publish });
    return res.status(200).json({
      success: true,
      message: `Message ${msg.publish ? "publié" : "dépublié"} avec succès`,
      data: { id: msg.id, publish: msg.publish },
    });
  } catch (error) {
    console.error("togglePublish error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllMessages,
  getMessageById,
  createMessage,
  updateMessage,
  deleteMessage,
  togglePublish,
};
