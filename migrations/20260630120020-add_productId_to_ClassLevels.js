'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
     await queryInterface.addColumn('ClassLevels', 'productId', {
        type: Sequelize.STRING
      });
  },

  async down (queryInterface, Sequelize) {
        await queryInterface.removeColumn('ClassLevels', 'productId');

  }
};
