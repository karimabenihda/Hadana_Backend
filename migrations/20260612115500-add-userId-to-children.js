'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Children', 'userId', {
      type: Sequelize.INTEGER,
      allowNull: true, // Allow null for existing records if any, or set to false if table is empty
      references: {
        model: 'Users',
        key: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Children', 'userId');
  },
};
