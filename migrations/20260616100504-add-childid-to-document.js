'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
     await queryInterface.addColumn('Documents', 'childId', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'Children',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      });
  },

  async down (queryInterface, Sequelize) {
     await queryInterface.removeColumn('Documents', 'childId');
  }
};
