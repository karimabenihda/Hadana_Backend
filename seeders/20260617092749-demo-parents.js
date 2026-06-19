'use strict';
const { faker } = require('@faker-js/faker');

module.exports = {
  async up(queryInterface, Sequelize) {
    const users = await queryInterface.sequelize.query(
      `SELECT id from "Users" WHERE role = 'parent' AND id NOT IN (SELECT "userId" FROM "Parents");`
    );
    
    if (!users[0].length) return;

    const parents = users[0].map(user => ({
      userId: user.id,
      phone: faker.phone.number(),
      address: faker.location.streetAddress(),
      cin: faker.string.alphanumeric(8).toUpperCase(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    await queryInterface.bulkInsert('Parents', parents);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Parents', null, {});
  }
};
