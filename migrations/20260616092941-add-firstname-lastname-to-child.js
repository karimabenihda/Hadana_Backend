'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
     await queryInterface.addColumn('Children', 'firstname', {
        type: Sequelize.STRING
      });
      await queryInterface.addColumn('Children', 'lastname', {
        type: Sequelize.STRING
      });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Children', 'firstname');
    await queryInterface.removeColumn('Children', 'lastname');
  }
};
