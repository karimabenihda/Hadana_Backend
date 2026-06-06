require("dotenv").config();
const express=require("express");
const sql = require("./config/db")
const app =express();

const PORT=process.env.PORT


const requestHandler=async(req,res)=>{
    const result =await sql`SELECT version()`;
    const {version}=result[0];
    res.writeHead(200, { "Content-Type": "text/plain" });
    res.end(version);
    
}

app.listen(PORT,()=>{
    console.log(`server is running on port ${PORT}`);
});
