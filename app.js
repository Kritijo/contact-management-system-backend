import dotenv from "dotenv";
import express from "express";
import { prisma } from "./lib/prisma.js";
import cors from "cors";

dotenv.config();

const PORT = process.env.PORT || 3000;
const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.get("/contacts", async (req, res) => {
  try {
    const contacts = await prisma.contact.findMany();
    res.status(200).json(contacts);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch contacts" });
    console.error(error);
  }
});

const validationMiddleware = (req, res, next) => {
  const emailRegEx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegEx = /^[0-9]{10}$/;

  const { email, phone } = req.body;
  const errors = [];

  if (req.method === "POST") {
    if (!req.body.name || !req.body.email || !req.body.phone) {
      return res.status(400).json({
        error: "Name, email, and phone are required",
      });
    }
  }

  if (email && !emailRegEx.test(String(email).toLowerCase())) {
    errors.push("Invalid email format");
  }
  if (phone && !phoneRegEx.test(String(phone))) {
    errors.push("Invalid phone number format");
  }
  if (errors.length > 0) {
    return res.status(400).json({ errors });
  }
  next();
};

app.post("/contacts", validationMiddleware, async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    const contact = await prisma.contact.create({
      data: {
        name,
        email,
        phone,
        message: message || null,
      },
    });
    res.status(201).json({ message: "Contact created successfully!", contact });
  } catch (error) {
    res.status(500).json({ error: "Failed to create contact" });
    console.error(error);
  }
});

app.put("/contacts/:id", validationMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, message } = req.body;
    const data = {
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email }),
      ...(phone !== undefined && { phone }),
      ...(message !== undefined && { message }),
    };

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: "No fields provided to update" });
    }

    const contact = await prisma.contact.update({
      where: { id },
      data,
    });

    res.status(200).json({ message: "Contact updated successfully!", contact });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Contact not found" });
    }
    res.status(500).json({ error: "Failed to update contact" });
    console.error(error);
  }
});

app.delete("/contacts/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.contact.delete({ where: { id } });
    res.status(200).json({ message: "Contact deleted successfully!" });
  } catch (error) {
    if (error.code === "P2025") {
      return res.status(404).json({ error: "Contact not found" });
    }
    res.status(500).json({ error: "Failed to delete contact" });
    console.error(error);
  }
});

app.listen(PORT, () => {
  console.log(`Express server running at http://localhost:${PORT}`);
});
