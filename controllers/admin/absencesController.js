const { Absence, User } = require("../../models");
const { Op, fn, col, literal } = require("sequelize");

// GET /api/admin/absences
const getAllAbsences = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 15,
      search = "",
      isJustificated,
      startDate,
      endDate,
      userId,
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = {};

    if (userId) where.userId = userId;
    if (isJustificated !== undefined) where.isJustificated = isJustificated === "true";
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date[Op.gte] = new Date(startDate);
      if (endDate) where.date[Op.lte] = new Date(endDate);
    }

    const { count, rows } = await Absence.findAndCountAll({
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
      order: [["date", "DESC"]],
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
    console.error("getAllAbsences error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/absences/stats
const getAbsenceStats = async (req, res) => {
  try {
    const [total, justified, unjustified, todayCount, monthlyAbsences] = await Promise.all([
      Absence.count(),
      Absence.count({ where: { isJustificated: true } }),
      Absence.count({ where: { isJustificated: false } }),
      Absence.count({
        where: {
          date: {
            [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0)),
            [Op.lte]: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        },
      }),
      Absence.findAll({
        attributes: [
          [fn("TO_CHAR", col("date"), "YYYY-MM"), "month"],
          [fn("COUNT", col("id")), "count"],
        ],
        where: {
          date: {
            [Op.gte]: new Date(new Date().setMonth(new Date().getMonth() - 6)),
          },
        },
        group: [fn("TO_CHAR", col("date"), "YYYY-MM")],
        order: [[literal("month"), "ASC"]],
        raw: true,
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: { total, justified, unjustified, todayCount, monthlyAbsences },
    });
  } catch (error) {
    console.error("getAbsenceStats error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/absences/:id
const getAbsenceById = async (req, res) => {
  try {
    const absence = await Absence.findByPk(req.params.id, {
      include: [{ model: User, attributes: ["id", "firstname", "lastname", "email", "role"] }],
    });

    if (!absence) {
      return res.status(404).json({ success: false, message: "Absence non trouvée" });
    }

    return res.status(200).json({ success: true, data: absence });
  } catch (error) {
    console.error("getAbsenceById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/admin/absences
const createAbsence = async (req, res) => {
  try {
    const { userId, intitule, date, isJustificated = false, reason } = req.body;

    if (!userId || !date) {
      return res.status(400).json({
        success: false,
        message: "userId et date sont obligatoires",
      });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "Utilisateur non trouvé" });
    }

    const absence = await Absence.create({
      userId,
      intitule: intitule || `Absence du ${new Date(date).toLocaleDateString("fr-FR")}`,
      date,
      isJustificated,
      reason,
    });

    return res.status(201).json({
      success: true,
      message: "Absence enregistrée avec succès",
      data: absence,
    });
  } catch (error) {
    console.error("createAbsence error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/admin/absences/:id
const updateAbsence = async (req, res) => {
  try {
    const absence = await Absence.findByPk(req.params.id);
    if (!absence) {
      return res.status(404).json({ success: false, message: "Absence non trouvée" });
    }

    await absence.update(req.body);
    return res.status(200).json({
      success: true,
      message: "Absence mise à jour",
      data: absence,
    });
  } catch (error) {
    console.error("updateAbsence error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/admin/absences/:id
const deleteAbsence = async (req, res) => {
  try {
    const absence = await Absence.findByPk(req.params.id);
    if (!absence) {
      return res.status(404).json({ success: false, message: "Absence non trouvée" });
    }

    await absence.destroy();
    return res.status(200).json({ success: true, message: "Absence supprimée avec succès" });
  } catch (error) {
    console.error("deleteAbsence error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/admin/absences/:id/justify
const justifyAbsence = async (req, res) => {
  try {
    const { reason } = req.body;
    const absence = await Absence.findByPk(req.params.id);
    if (!absence) {
      return res.status(404).json({ success: false, message: "Absence non trouvée" });
    }

    await absence.update({ isJustificated: true, reason: reason || absence.reason });
    return res.status(200).json({
      success: true,
      message: "Absence justifiée",
      data: absence,
    });
  } catch (error) {
    console.error("justifyAbsence error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllAbsences,
  getAbsenceStats,
  getAbsenceById,
  createAbsence,
  updateAbsence,
  deleteAbsence,
  justifyAbsence,
};
