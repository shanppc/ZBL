const express = require("express");
const router = express.Router();
const {
  registerCustomer,
  listCustomers,
  getCustomerWithId,
  loginCustomer
} = require("../controllers/customer.controller");

const {AllAccounts} = require("../controllers/account.controller")
router.post("/", registerCustomer);
router.get("/", listCustomers);
router.get("/:id", getCustomerWithId);
router.get("/:customerId/accounts", AllAccounts);
router.post("/login", loginCustomer);


module.exports = router;
