const { Bulletin, Child, Educator, User, Group, ClassLevel } = require("../../models");
const { Op } = require("sequelize");

// GET /api/admin/bulletins
const getAllBulletins = async (req, res) => {
  try {
    const { page = 1, limit = 15, search = "", childId, educatorId, evaluation } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = {};

    if (childId) where.childId = childId;
    if (educatorId) where.educatorId = educatorId;
    if (evaluation) where.evaluation = evaluation;

    const { count, rows } = await Bulletin.findAndCountAll({
      where,
      include: [
        {
          model: Child,
          include: [
            {
              model: User,
              attributes: ["firstname", "lastname"],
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
            { model: ClassLevel, attributes: ["label"] },
            { model: Group, attributes: ["name"] },
          ],
        },
        {
          model: Educator,
          include: [{ model: User, attributes: ["firstname", "lastname"] }],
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
    console.error("getAllBulletins error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/bulletins/:id
const getBulletinById = async (req, res) => {
  try {
    const bulletin = await Bulletin.findByPk(req.params.id, {
      include: [
        {
          model: Child,
          include: [
            { model: User, attributes: ["firstname", "lastname"] },
            { model: ClassLevel, attributes: ["label"] },
          ],
        },
        {
          model: Educator,
          include: [{ model: User, attributes: ["firstname", "lastname"] }],
        },
      ],
    });

    if (!bulletin) {
      return res.status(404).json({ success: false, message: "Bulletin non trouvé" });
    }

    return res.status(200).json({ success: true, data: bulletin });
  } catch (error) {
    console.error("getBulletinById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/admin/bulletins
const createBulletin = async (req, res) => {
  try {
    const { educatorId, childId, skill, evaluation, note } = req.body;

    if (!educatorId || !childId || !skill || !evaluation) {
      return res.status(400).json({
        success: false,
        message: "educatorId, childId, skill et evaluation sont obligatoires",
      });
    }

    const bulletin = await Bulletin.create({ educatorId, childId, skill, evaluation, note });

    return res.status(201).json({
      success: true,
      message: "Bulletin créé avec succès",
      data: bulletin,
    });
  } catch (error) {
    console.error("createBulletin error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/admin/bulletins/:id
const updateBulletin = async (req, res) => {
  try {
    const bulletin = await Bulletin.findByPk(req.params.id);
    if (!bulletin) {
      return res.status(404).json({ success: false, message: "Bulletin non trouvé" });
    }

    await bulletin.update(req.body);
    return res.status(200).json({
      success: true,
      message: "Bulletin mis à jour",
      data: bulletin,
    });
  } catch (error) {
    console.error("updateBulletin error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/admin/bulletins/:id
const deleteBulletin = async (req, res) => {
  try {
    const bulletin = await Bulletin.findByPk(req.params.id);
    if (!bulletin) {
      return res.status(404).json({ success: false, message: "Bulletin non trouvé" });
    }

    await bulletin.destroy();
    return res.status(200).json({ success: true, message: "Bulletin supprimé avec succès" });
  } catch (error) {
    console.error("deleteBulletin error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/bulletins/child/:childId — all bulletins for one child
const getBulletinsByChild = async (req, res) => {
  try {
    const bulletins = await Bulletin.findAll({
      where: { childId: req.params.childId },
      include: [
        { model: Educator, include: [{ model: User, attributes: ["firstname", "lastname"] }] },
      ],
      order: [["createdAt", "DESC"]],
    });

    return res.status(200).json({ success: true, data: bulletins });
  } catch (error) {
    console.error("getBulletinsByChild error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllBulletins,
  getBulletinById,
  createBulletin,
  updateBulletin,
  deleteBulletin,
  getBulletinsByChild,
};
