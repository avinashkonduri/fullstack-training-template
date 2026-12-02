import * as userService from '../services/user.service.js';

// GET all users
export const getAllUsers = async (req, res, next) => {

  try {

    const users = await userService.getAllUsers();

    res.status(200).json({
      success: true,
      count: users.length,
      data: users
    });

  } catch (error) {

    next(error);

  }
};

// GET user by ID
export const getUserById = async (req, res, next) => {

  try {

    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID'
      });
    }

    const user = await userService.getUserById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });

  } catch (error) {

    next(error);

  }
};