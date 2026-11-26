const express = require("express");
const router = express.Router();

const {
    registerCustomer,
    loginCustomer
} = require("../controllers/customer.controller");

const { authCustomer } = require("../middlewares/auth.middleware");

router.post("/signup", registerCustomer);
router.post("/login", loginCustomer);

// Test Api // Temp api
router.get("/profile", authCustomer, (req, res) => {
    res.status(200).json({
        message: "Authentication successful",
        customer: req.customer
    });
});

module.exports = router;
