const { ethers } = require("ethers");

/**
 * Middleware to verify wallet signature for protected routes.
 *
 * Expects headers:
 *   x-wallet-address: The wallet address claiming identity
 *   x-signature: Signature of a known message
 *   x-message: The message that was signed
 */
const verifyWallet = (req, res, next) => {
  try {
    const walletAddress = req.headers["x-wallet-address"];
    const signature = req.headers["x-signature"];
    const message = req.headers["x-message"];

    if (!walletAddress || !signature || !message) {
      return res.status(401).json({
        error: "Missing authentication headers (x-wallet-address, x-signature, x-message)",
      });
    }

    // Recover the address from the signature
    const recoveredAddress = ethers.verifyMessage(message, signature);

    if (recoveredAddress.toLowerCase() !== walletAddress.toLowerCase()) {
      return res.status(401).json({
        error: "Wallet signature verification failed",
      });
    }

    req.walletAddress = walletAddress;
    next();
  } catch (error) {
    return res.status(401).json({
      error: "Invalid signature: " + error.message,
    });
  }
};

module.exports = { verifyWallet };
