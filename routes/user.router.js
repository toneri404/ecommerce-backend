import express from "express";

import {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  loginUser
} from "../controllers/user.controller.js";

const router = express.Router();

router.get("/", getUsers); // get all users
router.get("/:id", getUser); // get a single user by id

// auth routes
router.post("/", createUser); // register user
router.post("/login", loginUser); // login user

router.put("/:id", updateUser); // update an existing user
router.delete("/:id", deleteUser); // delete a user

export default router;
