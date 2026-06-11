require("dotenv").config();

const http=require("http");

const DATABASE_URL=process.env.DATABASE_URL

const {neon}=require("@neondatabase/serverless");

const sql= neon(DATABASE_URL);

module.exports = sql
