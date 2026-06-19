'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Rooms
    const rooms = [
      { name: 'Salle Éveil 1', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Salle Éveil 2', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Salle Grand 1', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Salle Grand 2', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Salle Jeu Libres', createdAt: new Date(), updatedAt: new Date() },
    ];
    await queryInterface.bulkInsert('Rooms', rooms);
    
    // Fetch rooms to get IDs
    const dbRooms = await queryInterface.sequelize.query(
      `SELECT id from "Rooms";`
    );
    const roomIds = dbRooms[0].map(r => r.id);

    // Class Levels
    const classLevels = [
      { label: 'Crèche (0-1 ans)', minAge: 0, maxAge: 1, pricing: 1500, createdAt: new Date(), updatedAt: new Date() },
      { label: 'Petite Section (1-2 ans)', minAge: 1, maxAge: 2, pricing: 1300, createdAt: new Date(), updatedAt: new Date() },
      { label: 'Moyenne Section (2-3 ans)', minAge: 2, maxAge: 3, pricing: 1200, createdAt: new Date(), updatedAt: new Date() },
      { label: 'Grande Section (3-5 ans)', minAge: 3, maxAge: 5, pricing: 1100, createdAt: new Date(), updatedAt: new Date() },
    ];
    await queryInterface.bulkInsert('ClassLevels', classLevels);

    // Fetch class levels to get IDs
    const dbClassLevels = await queryInterface.sequelize.query(
      `SELECT id from "ClassLevels";`
    );
    const classLevelIds = dbClassLevels[0].map(cl => cl.id);

    // Groups
    const groups = [
      { name: 'Les Petits Lapins', classLevelId: classLevelIds[0], roomId: roomIds[0], capacity: 10, status: 'active', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Les Oursons', classLevelId: classLevelIds[1], roomId: roomIds[1], capacity: 15, status: 'active', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Les Gazelles', classLevelId: classLevelIds[2], roomId: roomIds[2], capacity: 20, status: 'active', createdAt: new Date(), updatedAt: new Date() },
      { name: 'Les Lions', classLevelId: classLevelIds[3], roomId: roomIds[3], capacity: 20, status: 'active', createdAt: new Date(), updatedAt: new Date() },
    ];
    await queryInterface.bulkInsert('Groups', groups);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Groups', null, {});
    await queryInterface.bulkDelete('ClassLevels', null, {});
    await queryInterface.bulkDelete('Rooms', null, {});
  }
};
