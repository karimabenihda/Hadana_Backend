'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('EducatorGroups', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
       educatorId: {
    allowNull: false,
    type: Sequelize.INTEGER,
    references: {
      model: 'Educators',
      key: 'userId'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
        groupId: {
    allowNull: false,
    type: Sequelize.INTEGER,
    references: {
      model: 'Groups',
      key: 'id'
    },
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE'
  },
        role: {
    type: Sequelize.ENUM(
      'main_educator',
      'assistant_educator',
      'substitute'
    ),
    defaultValue: 'assistant_educator'
  },
      startDate: {
        type: Sequelize.DATE
      },
      endDate: {
        type: Sequelize.DATE
      },
      status: {
        type: Sequelize.ENUM(
      'active',
      'inactive',
      'on_leave'
    ),
    defaultValue: 'active'
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('EducatorGroups');
  }
};