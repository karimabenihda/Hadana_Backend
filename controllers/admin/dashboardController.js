const {
  User,
  Child,
  Parent,
  Educator,
  Group,
  Room,
  ClassLevel,
  Payment,
  Invoice,
  Absence,
  Planning,
} = require("../../models");
const { Op, fn, col, literal } = require("sequelize");

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/dashboard/stats
// Returns global counts for the admin dashboard
// ──────────────────────────────────────────────────────────────────────────────
const getStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalChildren,
      totalParents,
      totalEducators,
      totalGroups,
      totalRooms,
      activeChildren,
      activeEducators,
      totalRevenue,
      pendingInvoices,
      todayAbsences,
      newUsersThisMonth,
      groupsPerLevel,
    ] = await Promise.all([
      User.count(),
      Child.count(),
      Parent.count(),
      Educator.count(),
      Group.count(),
      Room.count(),

      // Active children
      Child.count({ where: { status: "active" } }),

      // Active educators
      Educator.count({ where: { status: "active" } }),

      // Total revenue from payments
      Payment.sum("amount"),

      // Pending invoices
      Invoice.count({ where: { status: "pending" } }),

      // Today's absences
      Absence.count({
        where: {
          createdAt: {
            [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0)),
            [Op.lte]: new Date(new Date().setHours(23, 59, 59, 999)),
          },
        },
      }),

      // New users registered this month
      User.count({
        where: {
          createdAt: {
            [Op.gte]: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
          },
        },
      }),

      // Total groups per level
      Group.findAll({
        attributes: ["classLevelId", [fn("COUNT", col("Group.id")), "count"]],
        include: [{ model: ClassLevel, attributes: ["label"] }],
        group: ["classLevelId", "ClassLevel.id", "ClassLevel.label"],
        raw: true,
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totals: {
          users: totalUsers,
          children: totalChildren,
          parents: totalParents,
          educators: totalEducators,
          groups: totalGroups,
          rooms: totalRooms,
        },
        activity: {
          activeChildren,
          activeEducators,
          todayAbsences,
          newUsersThisMonth,
        },
        financial: {
          totalRevenue: totalRevenue || 0,
          pendingInvoices,
        },
        groupsPerLevel,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/dashboard/visitors
// Simulates website visitor tracking using registered user sign-ups as proxy.
// In production, integrate a real analytics SDK (Google Analytics, Plausible…)
// ──────────────────────────────────────────────────────────────────────────────
const getVisitorStats = async (req, res) => {
  try {
    // Monthly new registrations for the last 6 months (proxy for visitors)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlySignups = await User.findAll({
      attributes: [
        [fn("TO_CHAR", col("createdAt"), "YYYY-MM"), "month"],
        [fn("COUNT", col("User.id")), "count"],
      ],
      where: { createdAt: { [Op.gte]: sixMonthsAgo } },
      group: [fn("TO_CHAR", col("createdAt"), "YYYY-MM")],
      order: [[literal("month"), "ASC"]],
      raw: true,
    });

    // Role distribution
    const roleDistribution = await User.findAll({
      attributes: ["role", [fn("COUNT", col("id")), "count"]],
      group: ["role"],
      raw: true,
    });

    // Total registered users (used as a visitor baseline)
    const totalRegistered = await User.count();

    // Children per class level (useful occupancy insight)
    const childrenPerLevel = await Child.findAll({
      attributes: ["classLevelId", [fn("COUNT", col("Child.id")), "count"]],
      group: ["classLevelId", "ClassLevel.id", "ClassLevel.label"],
      include: [{ model: ClassLevel, attributes: ["label"] }],
      raw: true,
    });

    return res.status(200).json({
      success: true,
      data: {
        totalRegistered,
        monthlySignups,
        roleDistribution,
        childrenPerLevel,
        note: "Visitor data is based on user registrations. Integrate an analytics provider (e.g. Google Analytics 4, Plausible, or Fathom) for real page-view tracking.",
      },
    });
  } catch (error) {
    console.error("Visitor stats error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/dashboard/recent-activity
// Returns the 10 most recently created users + recent absences
// ──────────────────────────────────────────────────────────────────────────────
const getRecentActivity = async (req, res) => {
  try {
    const [recentUsers, recentAbsences, upcomingPlannings] = await Promise.all([
      User.findAll({
        attributes: ["id", "firstname", "lastname", "email", "role", "createdAt"],
        order: [["createdAt", "DESC"]],
        limit: 10,
      }),
      Absence.findAll({
        include: [{ model: User, attributes: ["firstname", "lastname", "role"] }],
        order: [["createdAt", "DESC"]],
        limit: 10,
      }),
      Planning.findAll({
        include: [{ model: Group, attributes: ["name"] }],
        where: {
          date: { [Op.gte]: new Date() },
        },
        order: [["date", "ASC"]],
        limit: 5,
      }),
    ]);

    return res.status(200).json({
      success: true,
      data: { recentUsers, recentAbsences, upcomingPlannings },
    });
  } catch (error) {
    console.error("Recent activity error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/admin/dashboard/occupancy
// Returns group/room occupancy rates
// ──────────────────────────────────────────────────────────────────────────────
const getOccupancy = async (req, res) => {
  try {
    const groups = await Group.findAll({
      include: [
        { model: Room, attributes: ["intitule", "capacity", "status"] },
        { model: ClassLevel, attributes: ["label", "minAge", "maxAge"] },
        { model: Child, attributes: ["id"], where: { status: "active" }, required: false },
      ],
    });

    const occupancyData = groups.map((g) => ({
      groupId: g.id,
      groupName: g.name,
      capacity: g.capacity,
      enrolled: g.Children ? g.Children.length : 0,
      occupancyRate: g.capacity
        ? Math.round(((g.Children ? g.Children.length : 0) / g.capacity) * 100)
        : 0,
      room: g.Room,
      classLevel: g.ClassLevel,
      status: g.status,
    }));

    return res.status(200).json({ success: true, data: occupancyData });
  } catch (error) {
    console.error("Occupancy error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { getStats, getVisitorStats, getRecentActivity, getOccupancy };
