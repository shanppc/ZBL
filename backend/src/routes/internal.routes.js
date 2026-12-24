const express = require("express");

const router = express.Router();

const {getAccountToVerify} = require("../controllers/account.controller");
const {apiKeyAuth} = require("../middlewares/apiKey.middleware");

router.use(apiKeyAuth);

router.get("/accounts/:accountNumber/verify", getAccountToVerify);

module.exports = router;