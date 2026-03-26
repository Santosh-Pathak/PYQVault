const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const authController = {
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          success: false,
          error: 'Email and password are required'
        });
      }

      if (email !== process.env.ADMIN_EMAIL) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials'
        });
      }

      const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
      let isValidPassword = false;

      if (adminPasswordHash && adminPasswordHash.length > 0) {
        isValidPassword = await bcrypt.compare(password, adminPasswordHash);
      } else {
        if (process.env.NODE_ENV === 'development') {
          isValidPassword = password === 'admin123';
        } else {
          return res.status(401).json({
            success: false,
            error: 'Invalid credentials'
          });
        }
      }

      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials'
        });
      }

      const token = jwt.sign(
        { email, role: 'admin' },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
      );

      res.json({
        success: true,
        data: {
          token,
          admin: { email }
        },
        message: 'Login successful'
      });
    } catch (error) {
      next(error);
    }
  },

  async verify(req, res, next) {
    try {
      res.json({
        success: true,
        data: {
          authenticated: true,
          admin: req.admin
        }
      });
    } catch (error) {
      next(error);
    }
  }
};

module.exports = authController;
