'use strict';
const { faker } = require('@faker-js/faker');

module.exports = {
  async up(queryInterface, Sequelize) {
    const parents = await queryInterface.sequelize.query(`SELECT "userId" from "Parents";`);
    const classLevels = await queryInterface.sequelize.query(`SELECT id from "ClassLevels";`);
    const groups = await queryInterface.sequelize.query(`SELECT id from "Groups";`);

    if (!parents[0].length || !classLevels[0].length || !groups[0].length) return;

    const parentIds = parents[0].map(p => p.userId);
    const classLevelIds = classLevels[0].map(cl => cl.id);
    const groupIds = groups[0].map(g => g.id);

    const children = [];
    for (let i = 0; i < 40; i++) {
      children.push({
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        parentId: faker.helpers.arrayElement(parentIds),
        classLevelId: faker.helpers.arrayElement(classLevelIds),
        groupId: faker.helpers.arrayElement(groupIds),
        birthDate: faker.date.birthdate({ min: 1, max: 5, mode: 'age' }),
        gender: faker.helpers.arrayElement(['M', 'F']),
        enrollmentDate: faker.date.past(),
        status: faker.helpers.arrayElement(['active', 'pending', 'inactive']),
        allergy: faker.datatype.boolean(),
        specialNeeds: faker.datatype.boolean(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    await queryInterface.bulkInsert('Children', children);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Children', null, {});
  }
};
