const { User, Parent, Child, Invoice, Payment } = require("../../models");
const { Op } = require("sequelize");
const bcrypt = require("bcryptjs");

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/parents
// ──────────────────────────────────────────────────────────────────────────────
const getAllParents = async (req, res) => {
  try {
    const { page = 1, limit = 50, search = "" } = req.query;
    const offset = (parseInt(page) - 1) * (parseInt(limit) || 50);

    const searchWhere = search
      ? {
          [Op.or]: [
            { "$User.firstname$": { [Op.iLike || Op.like]: `%${search}%` } },
            { "$User.lastname$": { [Op.iLike || Op.like]: `%${search}%` } },
            { "$User.email$": { [Op.iLike || Op.like]: `%${search}%` } },
            { "$Children.firstName$": { [Op.iLike || Op.like]: `%${search}%` } },
            { "$Children.lastName$": { [Op.iLike || Op.like]: `%${search}%` } },
          ],
        }
      : {};

    const { count, rows } = await Parent.findAndCountAll({
      where: searchWhere,
      include: [
        {
          model: User,
          attributes: ["id", "firstname", "lastname", "email", "phone", "role", "activate"],
        },
        {
          model: Child,
          attributes: ["id", "firstName", "lastName", "birthDate", "gender", "status"],
        },
      ],
      limit: parseInt(limit) || 50,
      offset: offset || 0,
      order: [["createdAt", "DESC"]],
      distinct: true,
    });

    return res.status(200).json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit) || 50,
        totalPages: Math.ceil(count / (parseInt(limit) || 50)),
      },
    });
  } catch (error) {
    console.error("❌ getAllParents error:", error);
    return res.status(500).json({ success: false, message: "Erreur lors de la récupération des parents", error: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/parents/:id
// ──────────────────────────────────────────────────────────────────────────────
const getParentById = async (req, res) => {
  try {
    const parent = await Parent.findByPk(req.params.id, {
      include: [
        {
          model: User,
          attributes: ["id", "firstname", "lastname", "email", "phone", "role", "activate", "createdAt"],
        },
        {
          model: Child,
          include: [{ model: User, attributes: ["firstname", "lastname"] }],
        },
        { model: Invoice, attributes: ["id", "amount", "status", "dueDate"] },
        { model: Payment, attributes: ["id", "amount", "paymentDate", "method"] },
      ],
    });

    if (!parent) {
      return res.status(404).json({ success: false, message: "Parent non trouvé" });
    }

    return res.status(200).json({ success: true, data: parent });
  } catch (error) {
    console.error("getParentById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// POST /api/admin/parents
// Creates a User with role 'parent' and a linked Parent profile
// ──────────────────────────────────────────────────────────────────────────────
const createParent = async (req, res) => {
  try {
    const { firstname, lastname, email, password, phone, address, image } = req.body;

    if (!firstname || !lastname || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "firstname, lastname, email et password sont obligatoires",
      });
    }

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: "Email déjà utilisé" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstname,
      lastname,
      email,
      password: hashedPassword,
      phone,
      role: "parent",
      activate: true,
    });

    const parentProfile = await Parent.create({
      userId: user.id,
      phone,
      address,
      image,
    });

    return res.status(201).json({
      success: true,
      message: "Parent créé avec succès",
      data: { user, parentProfile },
    });
  } catch (error) {
    console.error("createParent error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// PUT /api/admin/parents/:id
// Updates both User and Parent profile fields
// ──────────────────────────────────────────────────────────────────────────────
const updateParent = async (req, res) => {
  try {
    const parent = await Parent.findByPk(req.params.id, { include: [User] });
    if (!parent) {
      return res.status(404).json({ success: false, message: "Parent non trouvé" });
    }

    const { firstname, lastname, email, phone, address, image, activate } = req.body;

    // Update User fields if provided
    if (firstname || lastname || email || activate !== undefined) {
      await parent.User.update({
        ...(firstname && { firstname }),
        ...(lastname && { lastname }),
        ...(email && { email }),
        ...(phone && { phone }),
        ...(activate !== undefined && { activate }),
      });
    }

    // Update Parent profile
    await parent.update({
      ...(phone && { phone }),
      ...(address && { address }),
      ...(image && { image }),
    });

    return res.status(200).json({
      success: true,
      message: "Parent mis à jour avec succès",
      data: parent,
    });
  } catch (error) {
    console.error("updateParent error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// DELETE /api/admin/parents/:id
// Deletes Parent profile AND the linked User
// ──────────────────────────────────────────────────────────────────────────────
const deleteParent = async (req, res) => {
  try {
    const parent = await Parent.findByPk(req.params.id);
    if (!parent) {
      return res.status(404).json({ success: false, message: "Parent non trouvé" });
    }

    const userId = parent.userId;
    await parent.destroy();
    await User.destroy({ where: { id: userId } });

    return res.status(200).json({
      success: true,
      message: "Parent et compte utilisateur supprimés avec succès",
    });
  } catch (error) {
    console.error("deleteParent error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// PATCH /api/admin/parents/:id/activate
// Toggle account activation
// ──────────────────────────────────────────────────────────────────────────────
const toggleParentActivation = async (req, res) => {
  try {
    const parent = await Parent.findByPk(req.params.id, { include: [User] });
    if (!parent) {
      return res.status(404).json({ success: false, message: "Parent non trouvé" });
    }

    await parent.User.update({ activate: !parent.User.activate });

    return res.status(200).json({
      success: true,
      message: `Compte ${parent.User.activate ? "activé" : "désactivé"} avec succès`,
      data: { activated: parent.User.activate },
    });
  } catch (error) {
    console.error("toggleParentActivation error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllParents,
  getParentById,
  createParent,
  updateParent,
  deleteParent,
  toggleParentActivation,
};
