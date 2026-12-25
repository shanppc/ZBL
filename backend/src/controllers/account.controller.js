const { 
    getAccountByNumber,
    getAllAccounts,
    getAccountTransactions,
    verifyAccountForInternal,
    verifyTransactionForInternal
} = require("../services/account.service");

async function getAccountWithNumber(req, res) {
 try{
      const accountNumber = req.params.accountNumber;
      const customerId = req.customer.id;

      const account = await getAccountByNumber(accountNumber, customerId);

      if(!account) {
            return res.status(404).json({
                status: "not found",
                message: "Account not found"    
            });
        }

      return res.status(200).json({
            status: "success",
            message: "account fetched successfuly",
            data: account
        });

    }
    catch(error){
        console.error(error);
        return res.status(500).json({
            status: "error",
            message: "unexpected error"
        });
    }
    
}


async function AllAccounts(req, res) {
    try {
        const customerId = req.customer.id;

        const accounts = await getAllAccounts(customerId.trim());

        if (accounts === null) {
            return res.status(404).json({
                status: "error",
                message: "Customer does not exist"
            });
        }

        return res.status(200).json({
            status: "success",
            message: "Accounts fetched successfully",
            data: accounts
        });

    } catch (error) {
        console.error("Get customer accounts error:", error);

        return res.status(500).json({
            status: "error",
            message: "Internal server error"
        });
    }
}

async function getTxns(req, res) {
    try {
        const {accountNumber} = req.params;
        const customerId = req.customer.id;

        // Validate account number //
        if (
            typeof accountNumber !== "string" ||
            !/^\d{10}$/.test(accountNumber)
        ) {
            return res.status(400).json({
                status: "error",
                message: "Valid 10-digit account number is required"
            });
        }

        const transactions = await getAccountTransactions(accountNumber, customerId);

        if (transactions === null) {
            return res.status(404).json({
                status: "error",
                message: "Account not found"
            });
        }

        return res.status(200).json({
            status: "success",
            message: "Account transactions fetched successfully",
            data: transactions
        });

    } catch (error) {
        console.error("Transaction history error:", error);

        return res.status(500).json({
            status: "error",
            message: "Internal server error"
        });
    }
}

// only for internal //
async function getAccountToVerify(req, res) {
try{
    const accountNumber = req.params.accountNumber;

    const account = await verifyAccountForInternal(accountNumber);

    if(!account) {
        return res.status(404).json({
            status: "not found",
            message: "Account not found"    
        });
    }

    return res.status(200).json({
        status: "success",
        data: account
    });
}catch(error){
    console.error("Transaction history error:", error);

    return res.status(500).json({
        status: "error",
        message: "Internal server error"
    });
}

}

async function getTransactionToVerify(req, res) {
    try {

        const reference = req.params.reference;

        const tx = await verifyTransactionForInternal(reference);

        if(!tx) {
           return res.status(404).json({
                status: "falied",
                message: "tx not found"
            });
        }

        return res.status(200).json({
            status: "success",
            message: "Tx fetched successfuly",
            tx
        });

    }catch(error){
        res.status(500).json({
            status: "error",
            message: "internal server error"
        });
    }
}

/* async function createBankAccount(req, res) {
    try {
        const { customerId } = req.body;

        // Validate customer ID
        if (
            typeof customerId !== "string" ||
            !customerId.trim()
        ) {
            return res.status(400).json({
                status: "error",
                message: "Customer ID is required"
            });
        }

        // Create bnak account
        const bankAccount = await createAccount(customerId.trim());

        if (!bankAccount) {
            return res.status(404).json({
                status: "error",
                message: "Customer does not exist"
            });
        }

        return res.status(201).json({
            status: "success",
            message: "Account created successfully",
            data: bankAccount
        });

    } catch (err) {
        console.error("Account creation error:", err);

        return res.status(500).json({
            status: "error",
            message: "Internal server error"
        });
    }
} */

module.exports = { 
    getAccountWithNumber, 
    AllAccounts, 
    getTxns,
    getAccountToVerify,
    getTransactionToVerify
};