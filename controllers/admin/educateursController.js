const { User, Educator, Group, Bulletin, EducatorGroup } = require("../../models");
const { Op } = require("sequelize");
const bcrypt = require("bcryptjs");

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/educateurs
// ──────────────────────────────────────────────────────────────────────────────
const getAllEducateurs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      status,
      speciality,
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const educatorWhere = {};
    if (status) educatorWhere.status = status;
    if (speciality) educatorWhere.speciality = { [Op.like]: `%${speciality}%` };

    const userWhere = search
      ? {
          [Op.or]: [
            { firstname: { [Op.like]: `%${search}%` } },
            { lastname: { [Op.like]: `%${search}%` } },
            { email: { [Op.like]: `%${search}%` } },
          ],
        }
      : {};

    const { count, rows } = await Educator.findAndCountAll({
      where: educatorWhere,
      include: [
        {
          model: User,
          attributes: ["id", "firstname", "lastname", "email", "phone", "activate"],
          where: userWhere,
          required: !!search,
        },
        {
          model: Group,
          attributes: ["id", "name", "capacity"],
          through: { attributes: [] },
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
    console.error("getAllEducateurs error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/educateurs/:id
// ──────────────────────────────────────────────────────────────────────────────
const getEducateurById = async (req, res) => {
  try {
    const educator = await Educator.findByPk(req.params.id, {
      include: [
        { model: User, attributes: ["id", "firstname", "lastname", "email", "phone", "activate", "createdAt"] },
        { model: Group, attributes: ["id", "name", "capacity", "status"], through: { attributes: [] } },
        { model: Bulletin, attributes: ["id", "createdAt"], limit: 5, order: [["createdAt", "DESC"]] },
      ],
    });

    if (!educator) {
      return res.status(404).json({ success: false, message: "Éducateur non trouvé" });
    }

    return res.status(200).json({ success: true, data: educator });
  } catch (error) {
    console.error("getEducateurById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const { sendEducatorWelcomeEmail } = require("../../utils/sendEmail");

// ──────────────────────────────────────────────────────────────────────────────
// POST /api/admin/educateurs
// Creates a User with role 'educator' and a linked Educator profile
// ──────────────────────────────────────────────────────────────────────────────
const createEducateur = async (req, res) => {
  try {
    const {
      firstname,
      lastname,
      email,
      password,
      phone,
      birthDate,
      speciality,
      salary,
      hireDate,
      status = "active",
      image,
    } = req.body;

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
      role: "educator",
      activate: true,
    });

    const educatorProfile = await Educator.create({
      userId: user.id,
      phone,
      birthDate,
      speciality,
      salary,
      hireDate,
      status,
      image,
    });

    // Send welcome email with credentials
    try {
      await sendEducatorWelcomeEmail(email, password, `${firstname} ${lastname}`);
    } catch (mailError) {
      console.error("Failed to send welcome email:", mailError);
      // We don't fail the whole request if only the email fails, but we log it
    }

    return res.status(201).json({
      success: true,
      message: "Éducateur créé avec succès (Email envoyé)",
      data: { user, educatorProfile },
    });
  } catch (error) {
    console.error("createEducateur error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// PUT /api/admin/educateurs/:id
// ──────────────────────────────────────────────────────────────────────────────
const updateEducateur = async (req, res) => {
  try {
    const educator = await Educator.findByPk(req.params.id, { include: [User] });
    if (!educator) {
      return res.status(404).json({ success: false, message: "Éducateur non trouvé" });
    }

    const {
      firstname, lastname, email, activate,
      phone, birthDate, speciality, salary, hireDate, status, image,
    } = req.body;

    if (firstname || lastname || email || activate !== undefined) {
      await educator.User.update({
        ...(firstname && { firstname }),
        ...(lastname && { lastname }),
        ...(email && { email }),
        ...(phone && { phone }),
        ...(activate !== undefined && { activate }),
      });
    }

    await educator.update({
      ...(phone !== undefined && { phone }),
      ...(birthDate !== undefined && { birthDate }),
      ...(speciality !== undefined && { speciality }),
      ...(salary !== undefined && { salary }),
      ...(hireDate !== undefined && { hireDate }),
      ...(status !== undefined && { status }),
      ...(image !== undefined && { image }),
    });

    return res.status(200).json({
      success: true,
      message: "Éducateur mis à jour avec succès",
      data: educator,
    });
  } catch (error) {
    console.error("updateEducateur error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// DELETE /api/admin/educateurs/:id
// ──────────────────────────────────────────────────────────────────────────────
const deleteEducateur = async (req, res) => {
  try {
    const educator = await Educator.findByPk(req.params.id);
    if (!educator) {
      return res.status(404).json({ success: false, message: "Éducateur non trouvé" });
    }

    const userId = educator.userId;
    await educator.destroy();
    await User.destroy({ where: { id: userId } });

    return res.status(200).json({
      success: true,
      message: "Éducateur et compte utilisateur supprimés avec succès",
    });
  } catch (error) {
    console.error("deleteEducateur error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// PATCH /api/admin/educateurs/:id/groups
// Assign / unassign an educator to/from groups
// Body: { groupIds: [1, 3, 5] }   (replaces current assignment)
// ──────────────────────────────────────────────────────────────────────────────
const assignGroups = async (req, res) => {
  try {
    const { groupIds = [] } = req.body;
    const educator = await Educator.findByPk(req.params.id);

    if (!educator) {
      return res.status(404).json({ success: false, message: "Éducateur non trouvé" });
    }

    // Remove existing group assignments
    await EducatorGroup.destroy({ where: { educatorId: educator.id } });

    // Create new assignments
    const assignments = groupIds.map((gId) => ({ educatorId: educator.id, groupId: gId }));
    await EducatorGroup.bulkCreate(assignments);

    return res.status(200).json({
      success: true,
      message: "Groupes mis à jour avec succès",
      data: { educatorId: educator.id, groupIds },
    });
  } catch (error) {
    console.error("assignGroups error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllEducateurs,
  getEducateurById,
  createEducateur,
  updateEducateur,
  deleteEducateur,
  assignGroups,
};
