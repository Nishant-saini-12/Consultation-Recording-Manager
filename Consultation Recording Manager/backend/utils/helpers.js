const jwt = require('jsonwebtoken');

const generateToken = (user) => {
  return jwt.sign(
    { 
      userId: user._id, 
      role: user.role, 
      organizationId: user.organization 
    }, 
    process.env.JWT_SECRET || 'super_secret_jwt_signing_key_change_me_in_production', 
    {
      expiresIn: '30d',
    }
  );
};

module.exports = { generateToken };
