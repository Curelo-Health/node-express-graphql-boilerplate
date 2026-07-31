const expressAsyncHandler = require('express-async-handler');
const userService = require('../services/user.service');
const ApiResponse = require('../utils/ApiResponse');

const getUsers = expressAsyncHandler(async (req, res) => {
  const users = await userService.getAllUsers();
  return ApiResponse.success(res, users, 'Users fetched');
});

const getUser = expressAsyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  return ApiResponse.success(res, user, 'User fetched');
});

module.exports = { getUsers, getUser };
