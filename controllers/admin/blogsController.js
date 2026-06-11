const { Message, User } = require("../../models");
const { Op } = require("sequelize");

// ─────────────────────────────────────────────────────────────────────────────
// Blogs = Messages with typo = "blog"
// A blog post is an article visible on the public website managed by the admin.
// ─────────────────────────────────────────────────────────────────────────────

// GET /api/admin/blogs
const getAllBlogs = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = "", publish } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const where = { typo: "blog" };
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
    console.error("getAllBlogs error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// GET /api/admin/blogs/:id
const getBlogById = async (req, res) => {
  try {
    const blog = await Message.findOne({
      where: { id: req.params.id, typo: "blog" },
      include: [{ model: User, attributes: ["id", "firstname", "lastname"] }],
    });

    if (!blog) {
      return res.status(404).json({ success: false, message: "Article de blog non trouvé" });
    }

    return res.status(200).json({ success: true, data: blog });
  } catch (error) {
    console.error("getBlogById error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// POST /api/admin/blogs
const createBlog = async (req, res) => {
  try {
    const { titre, description, publish = false, image } = req.body;

    if (!titre || !description) {
      return res.status(400).json({
        success: false,
        message: "titre et description sont obligatoires",
      });
    }

    const blog = await Message.create({
      userId: req.user.id,
      titre,
      description,
      typo: "blog",
      publish,
      isCollectif: true,
      image,
    });

    return res.status(201).json({
      success: true,
      message: "Article de blog créé avec succès",
      data: blog,
    });
  } catch (error) {
    console.error("createBlog error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PUT /api/admin/blogs/:id
const updateBlog = async (req, res) => {
  try {
    const blog = await Message.findOne({ where: { id: req.params.id, typo: "blog" } });
    if (!blog) {
      return res.status(404).json({ success: false, message: "Article de blog non trouvé" });
    }

    const { typo, ...updateData } = req.body;
    await blog.update(updateData);

    return res.status(200).json({
      success: true,
      message: "Article mis à jour",
      data: blog,
    });
  } catch (error) {
    console.error("updateBlog error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// DELETE /api/admin/blogs/:id
const deleteBlog = async (req, res) => {
  try {
    const blog = await Message.findOne({ where: { id: req.params.id, typo: "blog" } });
    if (!blog) {
      return res.status(404).json({ success: false, message: "Article de blog non trouvé" });
    }

    await blog.destroy();
    return res.status(200).json({ success: true, message: "Article supprimé avec succès" });
  } catch (error) {
    console.error("deleteBlog error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// PATCH /api/admin/blogs/:id/publish
const toggleBlogPublish = async (req, res) => {
  try {
    const blog = await Message.findOne({ where: { id: req.params.id, typo: "blog" } });
    if (!blog) {
      return res.status(404).json({ success: false, message: "Article de blog non trouvé" });
    }

    await blog.update({ publish: !blog.publish });
    return res.status(200).json({
      success: true,
      message: `Article ${blog.publish ? "publié" : "dépublié"}`,
      data: { id: blog.id, publish: blog.publish },
    });
  } catch (error) {
    console.error("toggleBlogPublish error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
  toggleBlogPublish,
};
