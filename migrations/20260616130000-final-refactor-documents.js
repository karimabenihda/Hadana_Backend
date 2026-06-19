'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Parent Table
    try { await queryInterface.addColumn('Parents', 'cin', { type: Sequelize.STRING, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Parents', 'cin_fraudscore', { type: Sequelize.FLOAT, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Parents', 'cin_validation', { type: Sequelize.BOOLEAN, defaultValue: false }); } catch(e) {}
    try { await queryInterface.addColumn('Parents', 'image_fraudscore', { type: Sequelize.FLOAT, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Parents', 'image_validation', { type: Sequelize.BOOLEAN, defaultValue: false }); } catch(e) {}

    // Educator Table
    try { await queryInterface.addColumn('Educators', 'cin', { type: Sequelize.STRING, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Educators', 'cin_fraudscore', { type: Sequelize.FLOAT, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Educators', 'cin_validation', { type: Sequelize.BOOLEAN, defaultValue: false }); } catch(e) {}
    try { await queryInterface.addColumn('Educators', 'image_fraudscore', { type: Sequelize.FLOAT, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Educators', 'image_validation', { type: Sequelize.BOOLEAN, defaultValue: false }); } catch(e) {}

    // Child Table - Target names
    try { await queryInterface.addColumn('Children', 'birthCertificate', { type: Sequelize.STRING, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Children', 'birthCertificate_fraudscore', { type: Sequelize.FLOAT, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Children', 'birthCertificate_validation', { type: Sequelize.BOOLEAN, defaultValue: false }); } catch(e) {}
    try { await queryInterface.addColumn('Children', 'familyBook', { type: Sequelize.STRING, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Children', 'familyBook_fraudscore', { type: Sequelize.FLOAT, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Children', 'familyBook_validation', { type: Sequelize.BOOLEAN, defaultValue: false }); } catch(e) {}
    try { await queryInterface.addColumn('Children', 'image_fraudscore', { type: Sequelize.FLOAT, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Children', 'image_validation', { type: Sequelize.BOOLEAN, defaultValue: false }); } catch(e) {}

    // Rename existing columns if they are old style
    try { await queryInterface.renameColumn('Children', 'firstname', 'firstName'); } catch(e) {}
    try { await queryInterface.renameColumn('Children', 'lastname', 'lastName'); } catch(e) {}

    // Cleanup old experimental columns if they exist
    try { await queryInterface.removeColumn('Children', 'act_de_naissance'); } catch(e) {}
    try { await queryInterface.removeColumn('Children', 'act_de_naissance_fraudscore'); } catch(e) {}
    try { await queryInterface.removeColumn('Children', 'act_de_naissance_validation'); } catch(e) {}
    try { await queryInterface.removeColumn('Children', 'livret_de_famille'); } catch(e) {}
    try { await queryInterface.removeColumn('Children', 'livret_de_famille_fraudscore'); } catch(e) {}
    try { await queryInterface.removeColumn('Children', 'livret_de_famille_validation'); } catch(e) {}
    try { await queryInterface.removeColumn('Children', 'birth_certificate'); } catch(e) {}
    try { await queryInterface.removeColumn('Children', 'family_book'); } catch(e) {}

    // Drop Documents table if it still exists
    try { await queryInterface.dropTable('Documents'); } catch(e) {}
  },

  async down(queryInterface, Sequelize) {
    // Migration is robust enough that we don't need to undo
  }
};
