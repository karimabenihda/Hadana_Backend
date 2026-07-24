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
      limit = 50,
      search = "",
      status,
      groupId,
      classLevelId,
    } = req.query;

    const offset = (parseInt(page) - 1) * (parseInt(limit) || 50);

    const where = {};
    if (status && status !== 'all') where.status = status;
    if (groupId && groupId !== 'all') where.groupId = parseInt(groupId);
    if (classLevelId && classLevelId !== 'all') where.classLevelId = parseInt(classLevelId);

    // Search logic: Name of child or Name of parent
    const searchWhere = search ? {
      [Op.or]: [
        { firstName: { [Op.iLike || Op.like]: `%${search}%` } },
        { lastName: { [Op.iLike || Op.like]: `%${search}%` } },
        { "$Parent.User.firstname$": { [Op.iLike || Op.like]: `%${search}%` } },
        { "$Parent.User.lastname$": { [Op.iLike || Op.like]: `%${search}%` } },
      ],
    } : {};

    const { count, rows } = await Child.findAndCountAll({
      where: { ...where, ...searchWhere },
      include: [
        { 
          model: Parent, 
          include: [{ 
            model: User, 
            attributes: ["id", "firstname", "lastname", "email", "phone"],
          }] 
        },
        { model: Group, attributes: ["id", "name"] },
        { model: ClassLevel, attributes: ["id", "label", "minAge", "maxAge", "pricing"] },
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
    console.error("❌ getAllEnfants error:", error);
    return res.status(500).json({ success: false, message: "Erreur lors de la récupération des enfants", error: error.message });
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

    // ✅ Emit Socket.io event for real-time dashboard update (new enrollment)
    const { io } = require("../../index");
    if (io) {
      io.emit("dashboard_update", { type: "NEW_ENROLLMENT", child: { firstName: child.firstName, lastName: child.lastName } });
    }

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
