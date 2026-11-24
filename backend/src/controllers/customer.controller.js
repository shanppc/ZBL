const prisma = require("../config/prisma");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const{ createCustomer, 
        getAllCustomers, 
        getCustomerById
      } = require("../services/customer.service");

async function registerCustomer(req, res) {
  try {
    const { fullName, email, password } = req.body;

    // Validate input
    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      !fullName.trim() ||
      !email.trim()
    ) {
      return res.status(400).json({
        status: "error",
        message: "Full name and email are required",
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        status: "error",
        message: "Invalid email format",
      });
    }
    if ( typeof password !== "string" ||
        password.length < 8) {
          return res.status(400).json({
          status: "error",
          message: "Password must be at least 8 characters long"
        });
}

    // Create customer
    const customer = await createCustomer(fullName, email, password);

    return res.status(201).json({
      status: "success",
      message: "Customer created successfully",
      data: customer,
    });

  } catch (error) {
    // Handle duplicate email
    if (error.code === "P2002") {
      return res.status(409).json({
        status: "error",
        message: "Email already exists",
      });
    }

    console.error("Customer creation error:", error);

    return res.status(500).json({
      status: "error",
      message: "Internal server error",
    });
  }
}

async function listCustomers(req, res) {
  try {

    const listOfCustomers = await getAllCustomers();

    return res.status(200).json({
      status: "success",
      message: "Customers fetched successfully",
      data: listOfCustomers
    })

  } catch(error) {
    console.error("unexpected error", error)
    return res.status(500).json({
      status: "error",
      message: "unexpected error"
    });
  }
 
}

async function getCustomerWithId(req, res) {
  try {
    const id = req.params.id;
    const customer = await getCustomerById(id);
    if(!customer) {
      return res.status(404).json({
        status: "failed",
        message: "customer does not exist!"
      });
    }
    return res.status(200).json({
      status: "success", 
      message: "customer fetched successfuly",
      data: customer
    });

  } catch(err){
      console.error("unexpected error", err)
    return res.status(500).json({
      status: "error",
      message: "unexpected error"
    });

  }  

}

async function loginCustomer(req, res) {
try{ 
  const {email, password} = req.body;

  if (typeof email !== "string" || !email.trim()) {
    return res.status(400).json({
      message: "Valid email is required"
    });
  }
  const normalizedEmail = email.trim().toLowerCase();

  if ( typeof password !== "string" ||
      password.length < 8) {
      return res.status(400).json({
      status: "error",
      message: "Password must be at least 8 characters long"
    });
  }

  const customer = await prisma.customer.findUnique({
    where: {email: normalizedEmail}
  });

  if (!customer) {
    return res.status(401).json({
    message: "Invalid email or password"
    });
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    customer.passwordHash
  );

  if (!isPasswordValid) {
    return res.status(401).json({
    message: "Invalid email or password"
    });
  }

  const token = jwt.sign(
    { role: customer.role },
    process.env.JWT_SECRET,
    {
      subject: customer.id,
      expiresIn: "15m",
      algorithm: "HS256"
    }
  );

  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 15 * 60 * 1000
  });

  res.status(200).json({
        message: "Successfuly logned in",
        user: {
            id: customer.id,
            name: customer.fullName,
            email: customer.email,
            role: customer.role
    }
  });
}catch(error) {
  console.error(error);
  return res.status(500).json({message: "unexpected error"})
}
}

module.exports = {
  registerCustomer, 
  listCustomers,
  getCustomerWithId,
  loginCustomer
};
