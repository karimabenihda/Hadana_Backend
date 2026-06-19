const { User, Child, Parent, Group, ClassLevel } = require("../../models");
const { Op } = require("sequelize");
const { sendApprovalEmail, sendRejectionEmail } = require("../../utils/sendEmail");

// Helpers to handle notifications
const notifyStatusUpdate = async (childId, newStatus, reason = "") => {
  try {
    const child = await Child.findByPk(childId, {
      include: [{ 
        model: Parent, 
        include: [{ model: User, attributes: ["email"] }] 
      }]
    });
    
    if (!child || !child.Parent?.User?.email) return;

    const email = child.Parent.User.email;
    const name = `${child.firstName} ${child.lastName}`;

    if (newStatus === 'active') {
      await sendApprovalEmail(email, name);
    } else if (newStatus === 'rejected') {
      await sendRejectionEmail(email, name, reason || "Dossier incomplet ou manque de place.");
    }
  } catch (error) {
    console.error("Notification Error:", error);
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/enfants
// ──────────────────────────────────────────────────────────────────────────────
const getAllEnfants = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search = "",
      status,
      groupId,
      classLevelId,
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = {};
    if (status) where.status = status;
    if (groupId) where.groupId = groupId;
    if (classLevelId) where.classLevelId = classLevelId;

    const { count, rows } = await Child.findAndCountAll({
      where,
      include: [
        { 
          model: Parent, 
          required: true,
          include: [{ 
            model: User, 
            attributes: ["id", "firstname", "lastname", "email", "phone"],
            where: search
              ? {
                  [Op.or]: [
                    { firstname: { [Op.like]: `%${search}%` } },
                    { lastname: { [Op.like]: `%${search}%` } },
                  ],
                }
              : undefined,
          }] 
        },
        { model: Group, attributes: ["id", "name"] },
        { model: ClassLevel, attributes: ["id", "label", "minAge", "maxAge", "pricing"] },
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
    console.error("getAllEnfants error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const getEnfantById = async (req, res) => {
  try {
    const child = await Child.findByPk(req.params.id, {
      include: [
        {
          model: Parent,
          include: [
            { model: User, attributes: ["id", "firstname", "lastname", "email", "phone"] },
          ],
        },
      ],
    });

    if (!child) {
      return res.status(404).json({ success: false, message: "Enfant non trouvé" });
    }

    return res.status(200).json({ success: true, data: child });
  } catch (error) {
    console.error("getEnfantById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const createEnfant = async (req, res) => {
  try {
    const {
      parentId,
      groupId,
      classLevelId,
      birthDate,
      gender,
      enrollmentDate,
      status = "active",
      allergy = false,
      allergyDetails,
      specialNeeds = false,
      specialNeedsDetails,
      medicalNotes,
      doctorContact,
      image,
    } = req.body;

    const child = await Child.create({
      parentId,
      groupId,
      classLevelId,
      birthDate,
      gender,
      enrollmentDate,
      status,
      allergy,
      allergyDetails,
      specialNeeds,
      specialNeedsDetails,
      medicalNotes,
      doctorContact,
      image,
    });

    return res.status(201).json({
      success: true,
      message: "Enfant créé avec succès",
      data: child,
    });
  } catch (error) {
    console.error("createEnfant error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateEnfant = async (req, res) => {
  try {
    const child = await Child.findByPk(req.params.id);
    if (!child) {
      return res.status(404).json({ success: false, message: "Enfant non trouvé" });
    }

    const oldStatus = child.status;
    await child.update(req.body);

    if (req.body.status && req.body.status !== oldStatus) {
      await notifyStatusUpdate(child.id, req.body.status, req.body.reason);
    }

    return res.status(200).json({
      success: true,
      message: "Enfant mis à jour avec succès",
      data: child,
    });
  } catch (error) {
    console.error("updateEnfant error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const deleteEnfant = async (req, res) => {
  try {
    const child = await Child.findByPk(req.params.id);
    if (!child) {
      return res.status(404).json({ success: false, message: "Enfant non trouvé" });
    }

    await child.destroy();

    return res.status(200).json({
      success: true,
      message: "Enfant supprimé avec succès",
    });
  } catch (error) {
    console.error("deleteEnfant error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

const updateEnfantStatus = async (req, res) => {
  try {
    const { status, reason } = req.body;
    const allowed = ["active", "inactive", "suspended", "pending", "rejected"];

    if (!allowed.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Statut invalide. Valeurs acceptées: ${allowed.join(", ")}`,
      });
    }

    const child = await Child.findByPk(req.params.id);
    if (!child) {
      return res.status(404).json({ success: false, message: "Enfant non trouvé" });
    }

    const oldStatus = child.status;
    await child.update({ status });

    if (status !== oldStatus) {
      await notifyStatusUpdate(child.id, status, reason);
    }

    return res.status(200).json({
      success: true,
      message: "Statut mis à jour",
      data: { id: child.id, status: child.status },
    });
  } catch (error) {
    console.error("updateEnfantStatus error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllEnfants,
  getEnfantById,
  createEnfant,
  updateEnfant,
  deleteEnfant,
  updateEnfantStatus,
};
