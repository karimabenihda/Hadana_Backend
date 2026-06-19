const { faker } = require('@faker-js/faker');
const bcrypt = require('bcryptjs');

module.exports = {
  async up(queryInterface, Sequelize) {
    const users = [];
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Create 1 admin
    users.push({
      firstname: 'Admin',
      lastname: 'Hadana',
      email: 'admin@hadana.com',
      password: hashedPassword,
      phone: '0600000000',
      role: 'admin',
      activate: true,
      verificationToken: null,
      verificationTokenExpiry: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Create 1 parent for easy login
    users.push({
      firstname: 'Parent',
      lastname: 'Test',
      email: 'parent@test.com',
      password: hashedPassword,
      phone: '0611111111',
      role: 'parent',
      activate: true,
      verificationToken: null,
      verificationTokenExpiry: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Create 30 more users with various roles
    for (let i = 0; i < 30; i++) {
      users.push({
        firstname: faker.person.firstName(),
        lastname: faker.person.lastName(),
        email: faker.internet.email(),
        password: hashedPassword,
        phone: faker.phone.number(),
        role: faker.helpers.arrayElement(['parent', 'educator']),
        activate: true,
        verificationToken: faker.string.alphanumeric(64),
        verificationTokenExpiry: faker.date.future(),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    await queryInterface.bulkInsert('Users', users);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Users', null, {});
  },
};