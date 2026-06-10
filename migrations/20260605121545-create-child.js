'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Children', {
      userId: {
        allowNull: false,
        autoIncrement: false,
        primaryKey: true,
        type: Sequelize.INTEGER,
        references: {
          model: 'Users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      parentId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'Parents',
          key: 'userId'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      groupId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'Groups',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },

      birthDate: {
        type: Sequelize.DATE
      },
      gender: {
        type: Sequelize.STRING
      },
      enrollmentDate: {
        type: Sequelize.DATE
      },
      status: {
        type: Sequelize.STRING
      },
      allergy: {
        type: Sequelize.BOOLEAN
      },
      allergyDetails: {
        type: Sequelize.TEXT
      },
      specialNeeds: {
        type: Sequelize.BOOLEAN
      },
      specialNeedsDetails: {
        type: Sequelize.TEXT
      },
      medicalNotes: {
        type: Sequelize.TEXT
      },
      doctorContact: {
        type: Sequelize.STRING
      },
      image: {
        type: Sequelize.STRING
      },
      classLevelId: {
        type: Sequelize.INTEGER,
        references: {
          model: 'ClassLevels',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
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
    await queryInterface.dropTable('Children');
  }
};