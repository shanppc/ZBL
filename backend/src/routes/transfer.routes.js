const express = require("express");
const router = express.Router();
const {createTransfer} = require("../controllers/transfer.controller");
const { authCustomer } = require("../middlewares/auth.middleware");

router.use(authCustomer); // use midleware for authentication

router.post("/", createTransfer);

module.exports = router;