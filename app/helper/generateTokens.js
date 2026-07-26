const jwt = require("jsonwebtoken");

const generateTokens = (user) => {
  try {
    if (!user) {
      throw new Error("User data missing while generating token");
    }
    const payload = {
      _id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
    };

    const tokenMaxAge = "24h";

    const accessToken = jwt.sign(
      payload,
      process.env.JWT_ACCESS_TOKEN_SECRET_KEY,
      { expiresIn: tokenMaxAge },
    );

    return { accessToken };
  } catch (error) {
    throw new Error(error.message);
  }
};

module.exports = generateTokens;