const express = require("express");
const router = express.Router();

const { depositController } = require("../controllers/deposit.controller");
const { apiKeyAuth } = require("../middlewares/apiKey.middleware");

//internal api key is needed 
router.use(apiKeyAuth)

router.post("/", depositController);

module.exports = router;