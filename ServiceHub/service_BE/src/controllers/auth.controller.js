import * as authService from '../services/auth.service.js';

// Register user
export const register = async (req, res, next) => {

  try {

    if (process.env.ENABLE_PUBLIC_REGISTRATION !== 'true') {
      return res.status(403).json({
        success: false,
        message: 'Public registration is disabled'
      });
    }

    const { fullName, email, password } = req.body || {};

    // 1. Required fields
    if (
      typeof fullName !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      !fullName.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: 'Full name, email and password are required'
      });
    }

    // 2. Validate name
    if (fullName.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: 'Full name cannot exceed 100 characters'
      });
    }

    // 3. Validate email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
      !emailPattern.test(email.trim()) ||
      email.trim().length > 150
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email address'
      });
    }

    // 4. Validate password
    if (
      password.length < 15 ||
      Buffer.byteLength(password, 'utf8') > 72
    ) {
      return res.status(400).json({
        success: false,
        message: 'Password must have at least 15 characters and not exceed 72 bytes'
      });
    }

    // 5. Register user
    const user = await authService.registerUser({
      fullName,
      email,
      password
    });

    // 6. Send response
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: user
    });

  } catch (error) {

    next(error);

  }
};