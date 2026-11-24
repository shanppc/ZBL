const jwt = require("jsonwebtoken");

async function authCustomer(req, res, next) {
    const token = req.cookies?.token;

    if(!token){ return res.status(401).json({
        message: "token not avaliable"})
    }
    try{
        const decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"]
        });

        if (
            typeof decoded !== "object" ||
            !decoded.sub ||
            typeof decoded.sub !== "string"
        ) {
            return res.status(401).json({
                status: "error",
                message: "Invalid authentication token"
            });
        }

        if(decoded.role !== "CUSTOMER"){
            return res.status(403).json({
                message: "you don't have access"
            });
        }

        req.customer = {
            id: decoded.sub,
            role: decoded.role
        };
        
        next();

    }catch(error) {
        if (
            error instanceof jwt.TokenExpiredError ||
            error instanceof jwt.JsonWebTokenError
        ){
            return res.status(401).json({
            status: "error",
            message: "Invalid or expired authentication token"
            });
        }

        console.error("Authentication error:", error);

        return res.status(500).json({
            status: "error",
            message: "Internal server error"
        });
    }
}

module.exports = {authCustomer}