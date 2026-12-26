const express = require("express");
const router = express.Router();

const {
issueAccountLinkToken,
verifyAccountLinkToken
} = require("../controllers/account-link.controller");

const { authCustomer } = require("../middlewares/auth.middleware");
const {apiKeyAuth} = require("../middlewares/apiKey.middleware");

// Customer route
router.post("/token", authCustomer, issueAccountLinkToken);

// internal server-to-server routes
router.post("/verify",apiKeyAuth, verifyAccountLinkToken);

module.exports = router;