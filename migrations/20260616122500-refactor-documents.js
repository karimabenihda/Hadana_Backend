'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // This is the "target" state we want
    
    // Parent
    try { await queryInterface.addColumn('Parents', 'cin', { type: Sequelize.STRING, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Parents', 'cin_fraudscore', { type: Sequelize.FLOAT, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Parents', 'cin_validation', { type: Sequelize.BOOLEAN, defaultValue: false }); } catch(e) {}
    try { await queryInterface.addColumn('Parents', 'image_fraudscore', { type: Sequelize.FLOAT, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Parents', 'image_validation', { type: Sequelize.BOOLEAN, defaultValue: false }); } catch(e) {}

    // Educator
    try { await queryInterface.addColumn('Educators', 'cin', { type: Sequelize.STRING, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Educators', 'cin_fraudscore', { type: Sequelize.FLOAT, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Educators', 'cin_validation', { type: Sequelize.BOOLEAN, defaultValue: false }); } catch(e) {}
    try { await queryInterface.addColumn('Educators', 'image_fraudscore', { type: Sequelize.FLOAT, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Educators', 'image_validation', { type: Sequelize.BOOLEAN, defaultValue: false }); } catch(e) {}

    // Child
    try { await queryInterface.addColumn('Children', 'birthCertificate', { type: Sequelize.STRING, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Children', 'birthCertificate_fraudscore', { type: Sequelize.FLOAT, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Children', 'birthCertificate_validation', { type: Sequelize.BOOLEAN, defaultValue: false }); } catch(e) {}
    try { await queryInterface.addColumn('Children', 'familyBook', { type: Sequelize.STRING, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Children', 'familyBook_fraudscore', { type: Sequelize.FLOAT, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Children', 'familyBook_validation', { type: Sequelize.BOOLEAN, defaultValue: false }); } catch(e) {}
    try { await queryInterface.addColumn('Children', 'image_fraudscore', { type: Sequelize.FLOAT, allowNull: true }); } catch(e) {}
    try { await queryInterface.addColumn('Children', 'image_validation', { type: Sequelize.BOOLEAN, defaultValue: false }); } catch(e) {}

    // Rename/Cleanup old columns if they exist
    try { await queryInterface.renameColumn('Children', 'firstname', 'firstName'); } catch(e) {}
    try { await queryInterface.renameColumn('Children', 'lastname', 'lastName'); } catch(e) {}
    try { await queryInterface.renameColumn('Children', 'birthDate', 'birthDate'); } catch(e) {} // already exists usually

    // Remove obsolete act_de_naissance and livret_de_famille if they exist
    try { await queryInterface.removeColumn('Children', 'act_de_naissance'); } catch(e) {}
    try { await queryInterface.removeColumn('Children', 'act_de_naissance_fraudscore'); } catch(e) {}
    try { await queryInterface.removeColumn('Children', 'act_de_naissance_validation'); } catch(e) {}
    try { await queryInterface.removeColumn('Children', 'livret_de_famille'); } catch(e) {}
    try { await queryInterface.removeColumn('Children', 'livret_de_famille_fraudscore'); } catch(e) {}
    try { await queryInterface.removeColumn('Children', 'livret_de_famille_validation'); } catch(e) {}

    // Drop Documents table
    try { await queryInterface.dropTable('Documents'); } catch(e) {}
  },

  async down(queryInterface, Sequelize) {
    // Don't do much in down, we want to fix forward
  }
};
