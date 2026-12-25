const {randomBytes, createHash } = require("node:crypto");
const prisma = require("../config/prisma");

const TOKEN_TTL_MS = 5 * 60 * 1000;

const hashValue = (value) =>
  createHash("sha256").update(value).digest("hex");

async function createAccountLinkToken(
  customerId,
  accountNumber,
  challenge
) {
  if (!challenge || typeof challenge !== "string") {
    throw new Error("Invalid account link challenge");
  }

  const account = await prisma.account.findFirst({
    where: {
      accountNumber,
      customerId,
      isActive: true,
    },
    select: {
      id: true,
    },
  });

  if (!account) {
    const error = new Error("Account not found or not eligible");
    error.statusCode = 404;
    throw error;
  }

  const token = randomBytes(32).toString("hex");
  const tokenHash = hashValue(token);
  const challengeHash = hashValue(challenge);

  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);

  await prisma.accountLinkToken.create({
    data: {
      tokenHash,
      customerId,
      accountId: account.id,
      challengeHash,
      expiresAt,
    },
  });

  return {
    token,
    expiresAt,
  };
}

async function verifyAndConsumeAccountLinkToken(token, challenge) {
  const tokenHash = hashValue(token);
  const challengeHash = hashValue(challenge);
  const now = new Date();

  return await prisma.$transaction(async (tx) => {
    const record = await tx.accountLinkToken.findFirst({
      where: {
        tokenHash,
        challengeHash,
        consumedAt: null,
        expiresAt: { gt: now },
      },
      include: {
        account: true,
      },
    });

    if (!record) {
      return null;
    }

    // Recheck account ownership and eligibility.
    if (
      !record.account.isActive ||
      record.account.customerId !== record.customerId
    ) {
      return null;
    }

    // Atomically consume the token.
    const consumed = await tx.accountLinkToken.updateMany({
      where: {
        id: record.id,
        consumedAt: null,
        expiresAt: { gt: now },
        challengeHash,
      },
      data: {
        consumedAt: now,
      },
    });

    if (consumed.count !== 1) {
      return null;
    }

    return {
      verified: true,
      accountNumber: record.account.accountNumber,
    };
  });
}


module.exports = {
  createAccountLinkToken,
  verifyAndConsumeAccountLinkToken
}
