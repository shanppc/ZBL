const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");

const customerRoutes = require("./routes/customer.routes");
const accountRoutes = require("./routes/account.routes");
const transferRoutes = require("./routes/transfer.routes");
const depositRoutes = require("./routes/deposit.routes");
const offRampPayoutRoutes = require("./routes/offRampPayout.routes");
const internalRoutes = require("./routes/internal.routes");
const accountLinkRoutes = require("./routes/account-link.routes");


// Middleware
app.use(express.json());
app.use(cookieParser());

app.use("/api/customers", customerRoutes);
app.use("/api/accounts", accountRoutes);
app.use("/api/transfer", transferRoutes);
app.use("/api/v1/deposits", depositRoutes);
app.use("/api/v1/payouts", offRampPayoutRoutes);
app.use("/api/v1/internal", internalRoutes);
app.use("/api/v1/internal/account-link", accountLinkRoutes);

module.exports = app;