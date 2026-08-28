'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, _Sequelize) {
    await queryInterface.sequelize.query(`
      CREATE SEQUENCE account_number_seq
      START WITH 1000000000
      INCREMENT BY 1
      CACHE 1000;
    `);
  },

  async down(queryInterface, _Sequelize) {
    await queryInterface.sequelize.query(`
      DROP SEQUENCE IF EXISTS account_number_seq;
    `);
  },
};
