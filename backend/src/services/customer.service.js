const prisma = require("../config/prisma");
const bcrypt = require("bcryptjs");
const { createAccount } = require("./account.service");

async function createCustomer(fullName, email, password) {

  const normalizedEmail = email.trim().toLowerCase();

  const hashedPassword = await bcrypt.hash(password, 12);

  return prisma.$transaction(async (tx) => {

    const customer = await tx.customer.create({
      data: {
        fullName: fullName.trim(),
        email: normalizedEmail,
        passwordHash: hashedPassword
      }
    });

    const account = await createAccount(customer.id, tx);

    return {
      customer: {
        id: customer.id,
        fullName: customer.fullName,
        email: customer.email
      },
      bankAccount: {
        id: account.id,
        accountNumber: account.accountNumber
      }
    };

  });
}

async function getAllCustomers() {
  return prisma.customer.findMany({
    select: {
      id: true,
      fullName: true,
      email: true,
      createdAt: true
    }
  });
}

async function getCustomerById(id) {
    const customer = await prisma.customer.findUnique({
      where: {id},
      select: {
        id: true,
        fullName: true,
        email: true,
        createdAt: true
      }
    });
    return customer;
}

module.exports = {
  createCustomer, 
  getAllCustomers, 
  getCustomerById
};
