/**
 * Admin Settings Controller
 * Manages system-wide configuration for the crèche:
 *  - General info (name, address, email, phone, logo)
 *  - Capacity & operational settings
 *  - (extensible: opening hours, notification prefs, etc.)
 *
 * Settings are stored as key-value pairs in a simple JSON config.
 * If you have a Settings DB model, swap the in-memory store here.
 */

// In-memory default settings (replace with DB model in production)
const defaultSettings = {
  general: {
    name: "Hadana Crèche",
    address: "",
    email: "",
    phone: "",
    logo: "",
    website: "",
    description: "",
  },
  operations: {
    maxCapacityPerGroup: 15,
    openingTime: "07:30",
    closingTime: "18:30",
    workingDays: ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi"],
    defaultInvoiceDueDays: 30,
  },
  notifications: {
    sendEmailOnAbsence: true,
    sendEmailOnPayment: true,
    sendEmailOnInvoice: true,
    reminderDaysBeforeDue: 7,
  },
};

// Runtime store (singleton — persisted fields can be moved to DB)
let settings = { ...defaultSettings };

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/parametres
// Returns the full settings object
// ─────────────────────────────────────────────────────────────────────────────
const getParametres = async (req, res) => {
  try {
    return res.status(200).json({ success: true, data: settings });
  } catch (error) {
    console.error("getParametres error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/admin/parametres/:section
// Returns a single section (general | operations | notifications)
// ─────────────────────────────────────────────────────────────────────────────
const getSection = async (req, res) => {
  try {
    const { section } = req.params;
    const allowed = Object.keys(defaultSettings);

    if (!allowed.includes(section)) {
      return res.status(400).json({
        success: false,
        message: `Section invalide. Valeurs acceptées: ${allowed.join(", ")}`,
      });
    }

    return res.status(200).json({ success: true, data: settings[section] });
  } catch (error) {
    console.error("getSection error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /api/admin/parametres/:section
// Updates a single section (partial update supported)
// ─────────────────────────────────────────────────────────────────────────────
const updateSection = async (req, res) => {
  try {
    const { section } = req.params;
    const allowed = Object.keys(defaultSettings);

    if (!allowed.includes(section)) {
      return res.status(400).json({
        success: false,
        message: `Section invalide. Valeurs acceptées: ${allowed.join(", ")}`,
      });
    }

    // Merge update (partial patch)
    settings[section] = { ...settings[section], ...req.body };

    return res.status(200).json({
      success: true,
      message: `Paramètres (${section}) mis à jour avec succès`,
      data: settings[section],
    });
  } catch (error) {
    console.error("updateSection error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/admin/parametres/reset
// Resets all settings to factory defaults
// ─────────────────────────────────────────────────────────────────────────────
const resetParametres = async (req, res) => {
  try {
    settings = JSON.parse(JSON.stringify(defaultSettings)); // deep clone

    return res.status(200).json({
      success: true,
      message: "Paramètres réinitialisés aux valeurs par défaut",
      data: settings,
    });
  } catch (error) {
    console.error("resetParametres error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getParametres,
  getSection,
  updateSection,
  resetParametres,
};
