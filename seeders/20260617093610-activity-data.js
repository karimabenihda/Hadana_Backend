'use strict';
const { faker } = require('@faker-js/faker');

module.exports = {
  async up(queryInterface, Sequelize) {
    const children = await queryInterface.sequelize.query(`SELECT id, "parentId" from "Children";`);
    if (!children[0].length) return;

    const childData = children[0];

    // Invoices & Payments
    const invoices = [];
    const payments = [];
    for (const child of childData) {
      const amount = faker.number.int({ min: 1000, max: 2000 });
      const invoiceId = faker.number.int({ min: 10000, max: 99999 });
      
      invoices.push({
        childId: child.id,
        parentId: child.parentId,
        amount: amount,
        dueDate: faker.date.future(),
        status: faker.helpers.arrayElement(['paid', 'unpaid', 'overdue']),
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      payments.push({
        childId: child.id,
        parentId: child.parentId,
        amount: amount,
        paymentDate: faker.date.past(),
        paymentMethod: faker.helpers.arrayElement(['cash', 'transfer', 'check']),
        status: 'completed',
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    await queryInterface.bulkInsert('Invoices', invoices);
    await queryInterface.bulkInsert('Payments', payments);

    // Bulletins
    const bulletins = childData.map(child => ({
      childId: child.id,
      title: 'Bulletin Trimestriel',
      content: faker.lorem.paragraph(),
      period: 'T1 2024',
      date: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
    await queryInterface.bulkInsert('Bulletins', bulletins);

    // Absences
    const absences = [];
    for (let i = 0; i < 20; i++) {
      const child = faker.helpers.arrayElement(childData);
      absences.push({
        childId: child.id,
        date: faker.date.recent(),
        reason: faker.lorem.sentence(),
        status: faker.helpers.arrayElement(['justified', 'unjustified']),
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    await queryInterface.bulkInsert('Absences', absences);

    // Messages, Annonces, Blogs
    const messages = [];
    const annonces = [];
    const blogs = [];

    for (let i = 0; i < 5; i++) {
        messages.push({
            name: faker.person.fullName(),
            email: faker.internet.email(),
            subject: faker.lorem.words(3),
            message: faker.lorem.paragraph(),
            status: 'unread',
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        annonces.push({
            title: faker.lorem.sentence(),
            content: faker.lorem.paragraphs(2),
            target: faker.helpers.arrayElement(['all', 'parents', 'educators']),
            published: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        blogs.push({
            title: faker.lorem.sentence(),
            content: faker.lorem.paragraphs(3),
            author: faker.person.fullName(),
            image: faker.image.url(),
            published: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        });
    }

    await queryInterface.bulkInsert('Messages', messages);
    await queryInterface.bulkInsert('Annonces', annonces);
    await queryInterface.bulkInsert('Blogs', blogs);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Blogs', null, {});
    await queryInterface.bulkDelete('Annonces', null, {});
    await queryInterface.bulkDelete('Messages', null, {});
    await queryInterface.bulkDelete('Absences', null, {});
    await queryInterface.bulkDelete('Bulletins', null, {});
    await queryInterface.bulkDelete('Payments', null, {});
    await queryInterface.bulkDelete('Invoices', null, {});
  }
};
