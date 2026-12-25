const express = require("express");

const router = express.Router();

const {getAccountToVerify, getTransactionToVerify} = require("../controllers/account.controller");
const {apiKeyAuth} = require("../middlewares/apiKey.middleware");

router.use(apiKeyAuth);

router.get("/accounts/:accountNumber/verify", getAccountToVerify);
router.get("/transactions/:reference/verify", getTransactionToVerify );

module.exports = router;