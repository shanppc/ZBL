require("dotenv").config();

const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");

// Dedicated test accounts for the two restricted services.
// Set these BEFORE importing the services.
const testSettlementAccount = `ZBL-TEST-SETTLEMENT-${randomUUID()}`;
const testRaahvaAccount = `ZBL-TEST-RAAHVA-${randomUUID()}`;

process.env.ZBL_SETTLEMENT_ACCOUNT = testSettlementAccount;
process.env.RAAHVA_PAY_ACCOUNT = testRaahvaAccount;

const prisma = require("../src/config/prisma");

const { transfer } = require("../src/services/transfer.service");
const { deposit } = require("../src/services/deposit.service");
const { payout } = require("../src/services/offRampPayout.service");

const testAccountNumbers = [];
const testReferences = [];

async function createTestAccount(balance = "0.00") {
    const accountNumber = `ZBL-TEST-${randomUUID()}`;

    const account = await prisma.account.create({
        data: {
            accountNumber,
            balance
        }
    });

    testAccountNumbers.push(accountNumber);

    return account;
}

function createReference() {
    const reference = `ZBL-LEDGER-TEST-${randomUUID()}`;
    testReferences.push(reference);
    return reference;
}

async function assertLedger(reference, sourceAccount, destinationAccount, amount) {
    const transaction = await prisma.bankTransaction.findUnique({
        where: { reference }
    });

    assert.ok(transaction, "Transaction should exist");
    assert.equal(transaction.status, "COMPLETED");

    const entries = await prisma.ledgerEntry.findMany({
        where: {
            transactionId: transaction.id
        },
        include: {
            account: {
                select: {
                    accountNumber: true
                }
            }
        }
    });

    assert.equal(entries.length, 2, "Transaction must have exactly two ledger entries");

    const debit = entries.find(entry => entry.entryType === "DEBIT");
    const credit = entries.find(entry => entry.entryType === "CREDIT");

    assert.ok(debit, "DEBIT entry must exist");
    assert.ok(credit, "CREDIT entry must exist");

    assert.equal(debit.account.accountNumber, sourceAccount);
    assert.equal(credit.account.accountNumber, destinationAccount);

    assert.ok(debit.amount.eq(amount), "DEBIT amount must match transaction amount");
    assert.ok(credit.amount.eq(amount), "CREDIT amount must match transaction amount");

    assert.ok(debit.amount.eq(credit.amount), "DEBIT and CREDIT must balance");
}

// 1. Transfer ledger test
test("Transfer creates correct DEBIT and CREDIT ledger entries", async () => {
    const sender = await createTestAccount("100.00");
    const receiver = await createTestAccount("0.00");

    const reference = createReference();

    await transfer(
        sender.accountNumber,
        receiver.accountNumber,
        "10.00",
        reference
    );

    await assertLedger(
        reference,
        sender.accountNumber,
        receiver.accountNumber,
        "10.00"
    );

    const updatedSender = await prisma.account.findUnique({
        where: { id: sender.id }
    });

    const updatedReceiver = await prisma.account.findUnique({
        where: { id: receiver.id }
    });

    assert.ok(updatedSender.balance.eq("90.00"));
    assert.ok(updatedReceiver.balance.eq("10.00"));
});

// 2. Deposit ledger test
test("Deposit creates correct DEBIT and CREDIT ledger entries", async () => {
    const settlement = await createTestAccount("1000.00");
    const customer = await createTestAccount("0.00");

    // The service uses this environment variable as its source account.
    process.env.ZBL_SETTLEMENT_ACCOUNT = settlement.accountNumber;

    const reference = createReference();

    await deposit(
        customer.accountNumber,
        "10.00",
        reference
    );

    await assertLedger(
        reference,
        settlement.accountNumber,
        customer.accountNumber,
        "10.00"
    );

    const updatedCustomer = await prisma.account.findUnique({
        where: { id: customer.id }
    });

    assert.ok(updatedCustomer.balance.eq("10.00"));
});

// 3. Off-Ramp payout ledger test
test("Off-Ramp payout creates correct DEBIT and CREDIT ledger entries", async () => {
    const raahvaAccount = await createTestAccount("1000.00");
    const customer = await createTestAccount("0.00");

    process.env.RAAHVA_PAY_ACCOUNT = raahvaAccount.accountNumber;

    const reference = createReference();

    await payout(
        customer.accountNumber,
        "10.00",
        reference
    );

    await assertLedger(
        reference,
        raahvaAccount.accountNumber,
        customer.accountNumber,
        "10.00"
    );

    const updatedRaahva = await prisma.account.findUnique({
        where: { id: raahvaAccount.id }
    });

    const updatedCustomer = await prisma.account.findUnique({
        where: { id: customer.id }
    });

    assert.ok(updatedRaahva.balance.eq("990.00"));
    assert.ok(updatedCustomer.balance.eq("10.00"));
});

// 4. Failed transfer test
test("Failed transfer creates no ledger entries and changes no balances", async () => {
    const sender = await createTestAccount("5.00");
    const receiver = await createTestAccount("0.00");

    const reference = createReference();

    await assert.rejects(
        transfer(
            sender.accountNumber,
            receiver.accountNumber,
            "10.00",
            reference
        ),
        /Insufficient balance/
    );

    const transaction = await prisma.bankTransaction.findUnique({
        where: { reference }
    });

    assert.equal(transaction, null);

    const entries = await prisma.ledgerEntry.findMany({
        where: {
            transaction: {
                is: { reference }
            }
        }
    });

    assert.equal(entries.length, 0);

    const updatedSender = await prisma.account.findUnique({
        where: { id: sender.id }
    });

    const updatedReceiver = await prisma.account.findUnique({
        where: { id: receiver.id }
    });

    assert.ok(updatedSender.balance.eq("5.00"));
    assert.ok(updatedReceiver.balance.eq("0.00"));
});

// Clean up only the data created by this test file.
after(async () => {
    try {
        const transactions = await prisma.bankTransaction.findMany({
            where: {
                reference: { in: testReferences }
            },
            select: { id: true }
        });

        const transactionIds = transactions.map(tx => tx.id);

        if (transactionIds.length > 0) {
            await prisma.ledgerEntry.deleteMany({
                where: {
                    transactionId: { in: transactionIds }
                }
            });

            await prisma.bankTransaction.deleteMany({
                where: {
                    id: { in: transactionIds }
                }
            });
        }

        if (testAccountNumbers.length > 0) {
            await prisma.account.deleteMany({
                where: {
                    accountNumber: {
                        in: [
                            ...testAccountNumbers,
                            testSettlementAccount,
                            testRaahvaAccount
                        ]
                    }
                }
            });
        }
    } finally {
        await prisma.$disconnect();
    }
});
