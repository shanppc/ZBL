const { 
    createAccountLinkToken,
    verifyAndConsumeAccountLinkToken
 } = require("../services/account-link.service");

async function issueAccountLinkToken(req, res, next) {
  try {
    const { accountNumber, challenge } = req.body;

    if (
      typeof accountNumber !== "string" ||
      !/^\d{10}$/.test(accountNumber) ||
      typeof challenge !== "string" ||
      challenge.length < 32 ||
      challenge.length > 256
    ) {
      return res.status(400).json({
        error: "Invalid account number or challenge",
      });
    }

    const customerId = req.customer.id;

    const result = await createAccountLinkToken(
      customerId,
      accountNumber,
      challenge
    );

    return res.status(201).json({
      message: "Account link token issued",
      ...result,
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({
        error: error.message,
      });
    }

    return next(error);
  }
}

async function verifyAccountLinkToken(req, res, next) {
  try {
    const { token, challenge } = req.body;

    if (
      typeof token !== "string" ||
      !/^[a-f0-9]{64}$/i.test(token) ||
      typeof challenge !== "string" ||
      !/^[a-f0-9]{64}$/i.test(challenge)
    ) {
      return res.status(400).json({
        error: "Invalid token or challenge",
      });
    }

    const result = await verifyAndConsumeAccountLinkToken(
      token,
      challenge
    );

    if (!result) {
      return res.status(401).json({
        error: "Invalid, expired, or already consumed token",
      });
    }

    return res.status(200).json({
      message: "Account ownership verified",
      ...result,
    });
  } catch (error) {
    return next(error);
  }
}


module.exports = {
    issueAccountLinkToken,
    verifyAccountLinkToken
}