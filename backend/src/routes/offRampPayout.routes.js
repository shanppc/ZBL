const express = require("express");
const router = express.Router();

const {OffRampPayout} = require("../controllers/offRampPayout.controller");
const {apiKeyAuth} = require("../middlewares/apiKey.middleware");

router.use(apiKeyAuth);

router.post("/off-ramp", OffRampPayout);

module.exports = router
