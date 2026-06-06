'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Children', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      parentId: {
        type: Sequelize.INTEGER
      },
      userId: {
        type: Sequelize.INTEGER
      },
      firstName: {
        type: Sequelize.STRING
      },
      lastName: {
        type: Sequelize.STRING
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
        type: Sequelize.INTEGER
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