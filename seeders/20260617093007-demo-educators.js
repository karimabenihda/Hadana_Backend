'use strict';
const { faker } = require('@faker-js/faker');

module.exports = {
  async up(queryInterface, Sequelize) {
    const users = await queryInterface.sequelize.query(
      `SELECT id from "Users" WHERE role = 'educator' AND id NOT IN (SELECT "userId" FROM "Educators");`
    );

    if (!users[0].length) return;

    const educators = users[0].map(user => ({
      userId: user.id,
      phone: faker.phone.number(),
      birthDate: faker.date.birthdate({ min: 22, max: 55, mode: 'age' }),
      speciality: faker.helpers.arrayElement(['Petite enfance', 'Psychomotricité', 'Langues', 'Montessori']),
      salary: faker.number.int({ min: 3500, max: 8000 }),
      status: 'active',
      hireDate: faker.date.past(),
      cin: faker.string.alphanumeric(8).toUpperCase(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }));

    await queryInterface.bulkInsert('Educators', educators);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Educators', null, {});
  }
};
