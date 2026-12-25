const express = require("express");
const router = express.Router();

const {
issueAccountLinkToken,
verifyAccountLinkToken
} = require("../controllers/account-link.controller");

const { authCustomer } = require("../middlewares/auth.middleware");

// All account routes require customer authentication
router.use(authCustomer);

router.post("/token", issueAccountLinkToken);
router.post("/verify", verifyAccountLinkToken);

module.exports = router;