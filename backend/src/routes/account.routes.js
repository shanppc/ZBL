const express = require("express");
const router = express.Router();

const {
    getAccountWithNumber,
    getTxns
} = require("../controllers/account.controller");

const { authCustomer } = require("../middlewares/auth.middleware");

// All account routes require customer authentication
router.use(authCustomer);

router.get("/:accountNumber", getAccountWithNumber);
router.get("/:accountNumber/transactions", getTxns);

module.exports = router;
