const express = require("express");
const router = express.Router();

const authenticate = require("../middlewares/authenticate");
const authorize    = require("../middlewares/authorize");

const {
  dashboard,
  enfants,
  parents,
  educateurs,
  groupes,
  salles,
  tarifications,
  paiements,
  factures,
  messages,
  annonces,
  blogs,
  bulletins,
  absences,
  documents,
  archives,
  parametres,
} = require("../controllers/admin/gestionController");

// ── All admin routes require a valid JWT + admin role ─────────────────────────
router.use(authenticate);
router.use(authorize("admin"));

// ─────────────────────────────────────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────────────────────────────────────
router.get("/dashboard/stats",           dashboard.getStats);
router.get("/dashboard/visitors",        dashboard.getVisitorStats);
router.get("/dashboard/recent-activity", dashboard.getRecentActivity);
router.get("/dashboard/occupancy",       dashboard.getOccupancy);

// ─────────────────────────────────────────────────────────────────────────────
// ENFANTS (Children)
// ─────────────────────────────────────────────────────────────────────────────
router.get   ("/enfants",             enfants.getAllEnfants);
router.post  ("/enfants",             enfants.createEnfant);
router.get   ("/enfants/:id",         enfants.getEnfantById);
router.put   ("/enfants/:id",         enfants.updateEnfant);
router.delete("/enfants/:id",         enfants.deleteEnfant);
router.patch ("/enfants/:id/status",  enfants.updateEnfantStatus);

// ─────────────────────────────────────────────────────────────────────────────
// PARENTS
// ─────────────────────────────────────────────────────────────────────────────
router.get   ("/parents",              parents.getAllParents);
router.post  ("/parents",              parents.createParent);
router.get   ("/parents/:id",          parents.getParentById);
router.put   ("/parents/:id",          parents.updateParent);
router.delete("/parents/:id",          parents.deleteParent);
router.patch ("/parents/:id/activate", parents.toggleParentActivation);

// ─────────────────────────────────────────────────────────────────────────────
// ÉDUCATEURS (Educators)
// ─────────────────────────────────────────────────────────────────────────────
router.get   ("/educateurs",             educateurs.getAllEducateurs);
router.post  ("/educateurs",             educateurs.createEducateur);
router.get   ("/educateurs/:id",         educateurs.getEducateurById);
router.put   ("/educateurs/:id",         educateurs.updateEducateur);
router.delete("/educateurs/:id",         educateurs.deleteEducateur);
router.patch ("/educateurs/:id/groups",  educateurs.assignGroups);

// ─────────────────────────────────────────────────────────────────────────────
// GROUPES (Groups)
// ─────────────────────────────────────────────────────────────────────────────
router.get   ("/groupes",            groupes.getAllGroupes);
router.post  ("/groupes",            groupes.createGroupe);
router.get   ("/groupes/:id",        groupes.getGroupeById);
router.put   ("/groupes/:id",        groupes.updateGroupe);
router.delete("/groupes/:id",        groupes.deleteGroupe);
router.patch ("/groupes/:id/status", groupes.updateGroupeStatus);

// ─────────────────────────────────────────────────────────────────────────────
// SALLES (Rooms)
// ─────────────────────────────────────────────────────────────────────────────
router.get   ("/salles/available",   salles.getAvailableSalles);
router.get   ("/salles",             salles.getAllSalles);
router.post  ("/salles",             salles.createSalle);
router.get   ("/salles/:id",         salles.getSalleById);
router.put   ("/salles/:id",         salles.updateSalle);
router.delete("/salles/:id",         salles.deleteSalle);
router.patch ("/salles/:id/status",  salles.updateSalleStatus);

// ─────────────────────────────────────────────────────────────────────────────
// LEVELS (Class Levels / Tarifications)
// ─────────────────────────────────────────────────────────────────────────────
router.get   ("/levels",           tarifications.getAllTarifications);
router.post  ("/levels",           tarifications.createTarification);
router.get   ("/levels/:id",       tarifications.getTarificationById);
router.put   ("/levels/:id",       tarifications.updateTarification);
router.delete("/levels/:id",       tarifications.deleteTarification);

router.get   ("/tarifications",      tarifications.getAllTarifications);
router.post  ("/tarifications",      tarifications.createTarification);
router.get   ("/tarifications/:id",  tarifications.getTarificationById);
router.put   ("/tarifications/:id",  tarifications.updateTarification);
router.delete("/tarifications/:id",  tarifications.deleteTarification);

// ─────────────────────────────────────────────────────────────────────────────
// PAIEMENTS (Payments)
// ─────────────────────────────────────────────────────────────────────────────
router.get   ("/paiements/stats",        paiements.getPaiementStats);
router.get   ("/paiements",              paiements.getAllPaiements);
router.post  ("/paiements",              paiements.createPaiement);
router.get   ("/paiements/:id",          paiements.getPaiementById);
router.put   ("/paiements/:id",          paiements.updatePaiement);
router.delete("/paiements/:id",          paiements.deletePaiement);
router.patch ("/paiements/:id/status",   paiements.updatePaiementStatus);

// ─────────────────────────────────────────────────────────────────────────────
// FACTURES (Invoices)
// ─────────────────────────────────────────────────────────────────────────────
router.get   ("/factures/stats",         factures.getFactureStats);
router.get   ("/factures/overdue",       factures.getOverdueFactures);
router.get   ("/factures",               factures.getAllFactures);
router.post  ("/factures",               factures.createFacture);
router.get   ("/factures/:id",           factures.getFactureById);
router.put   ("/factures/:id",           factures.updateFacture);
router.delete("/factures/:id",           factures.deleteFacture);
router.patch ("/factures/:id/status",    factures.updateFactureStatus);

// ─────────────────────────────────────────────────────────────────────────────
// MESSAGES
// ─────────────────────────────────────────────────────────────────────────────
router.get   ("/messages",               messages.getAllMessages);
router.post  ("/messages",               messages.createMessage);
router.get   ("/messages/:id",           messages.getMessageById);
router.put   ("/messages/:id",           messages.updateMessage);
router.delete("/messages/:id",           messages.deleteMessage);
router.patch ("/messages/:id/publish",   messages.togglePublish);

// ─────────────────────────────────────────────────────────────────────────────
// ANNONCES (Noticeboard broadcasts)
// ─────────────────────────────────────────────────────────────────────────────
router.get   ("/annonces",               annonces.getAllAnnonces);
router.post  ("/annonces",               annonces.createAnnonce);
router.get   ("/annonces/:id",           annonces.getAnnonceById);
router.put   ("/annonces/:id",           annonces.updateAnnonce);
router.delete("/annonces/:id",           annonces.deleteAnnonce);
router.patch ("/annonces/:id/publish",   annonces.toggleAnnoncePublish);

// ─────────────────────────────────────────────────────────────────────────────
// BLOGS (Articles)
// ─────────────────────────────────────────────────────────────────────────────
router.get   ("/blogs",                  blogs.getAllBlogs);
router.post  ("/blogs",                  blogs.createBlog);
router.get   ("/blogs/:id",              blogs.getBlogById);
router.put   ("/blogs/:id",              blogs.updateBlog);
router.delete("/blogs/:id",              blogs.deleteBlog);
router.patch ("/blogs/:id/publish",      blogs.toggleBlogPublish);

// ─────────────────────────────────────────────────────────────────────────────
// BULLETINS (Progress Reports)
// ─────────────────────────────────────────────────────────────────────────────
router.get   ("/bulletins/child/:childId", bulletins.getBulletinsByChild);
router.get   ("/bulletins",              bulletins.getAllBulletins);
router.post  ("/bulletins",              bulletins.createBulletin);
router.get   ("/bulletins/:id",          bulletins.getBulletinById);
router.put   ("/bulletins/:id",          bulletins.updateBulletin);
router.delete("/bulletins/:id",          bulletins.deleteBulletin);

// ─────────────────────────────────────────────────────────────────────────────
// ABSENCES
// ─────────────────────────────────────────────────────────────────────────────
router.get   ("/absences/stats",         absences.getAbsenceStats);
router.get   ("/absences",               absences.getAllAbsences);
router.post  ("/absences",               absences.createAbsence);
router.get   ("/absences/:id",           absences.getAbsenceById);
router.put   ("/absences/:id",           absences.updateAbsence);
router.delete("/absences/:id",           absences.deleteAbsence);
router.patch ("/absences/:id/justify",   absences.justifyAbsence);

// ─────────────────────────────────────────────────────────────────────────────
// DOCUMENTS
// ─────────────────────────────────────────────────────────────────────────────
router.get   ("/documents/pending",      documents.getPendingDocuments);
router.get   ("/documents",              documents.getAllDocuments);
router.post  ("/documents",              documents.createDocument);
router.get   ("/documents/:id",          documents.getDocumentById);
router.put   ("/documents/:id",          documents.updateDocument);
router.delete("/documents/:id",          documents.deleteDocument);
router.patch ("/documents/:id/verify",   documents.verifyDocument);

// ─────────────────────────────────────────────────────────────────────────────
// ARCHIVES ENFANTS
// ─────────────────────────────────────────────────────────────────────────────
router.get   ("/archives/enfants",                   archives.getArchivedEnfants);
router.get   ("/archives/enfants/:id",               archives.getArchivedEnfantById);
router.patch ("/archives/enfants/:id/archive",       archives.archiveEnfant);
router.patch ("/archives/enfants/:id/restore",       archives.restoreEnfant);
router.delete("/archives/enfants/:id",               archives.permanentDeleteEnfant);

// ─────────────────────────────────────────────────────────────────────────────
// PARAMÈTRES (System Settings)
// ─────────────────────────────────────────────────────────────────────────────
router.get  ("/parametres",              parametres.getParametres);
router.get  ("/parametres/:section",     parametres.getSection);
router.put  ("/parametres/:section",     parametres.updateSection);
router.post ("/parametres/reset",        parametres.resetParametres);

module.exports = router;
