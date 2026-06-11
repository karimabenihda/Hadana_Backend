/**
 * GestionController – barrel file
 * Re-exports all admin sub-controllers for easy import in routes.
 *
 * Usage:
 *   const { dashboard, enfants, parents, educateurs, groupes, salles,
 *           tarifications, paiements, factures, messages, annonces,
 *           blogs, bulletins, absences, documents, archives, parametres
 *         } = require('./gestionController');
 */

const dashboard      = require('./dashboardController');
const enfants        = require('./enfantsController');
const parents        = require('./parentsController');
const educateurs     = require('./educateursController');
const groupes        = require('./groupesController');
const salles         = require('./sallesController');
const tarifications  = require('./tarificationsController');
const paiements      = require('./paiementsController');
const factures       = require('./facturesController');
const messages       = require('./messagesController');
const annonces       = require('./annoncesController');
const blogs          = require('./blogsController');
const bulletins      = require('./bulletinsController');
const absences       = require('./absencesController');
const documents      = require('./documentsController');
const archives       = require('./archivesController');
const parametres     = require('./parametresController');

module.exports = {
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
};
