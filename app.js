import dotenv from "dotenv";
import express from "express";

dotenv.config();

const PORT = process.env.PORT || 3000;
const app = express();

app.use(express.json());

app.get("/contacts", (req,res)=>{
    res.send("Fetch contacts");
})

app.post("/contacts", (req,res)=>{
    res.send("Create account");
})

app.put("/contacts/:id", (req,res)=>{
    res.send("Update contact");
})

app.delete("/contacts/:id", (req,res)=>{
    res.send("Delete contact");
})

app.listen(PORT, () => {
  console.log(`Express server running at http://localhost:${PORT}`);
});