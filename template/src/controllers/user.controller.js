import expressAsyncHandler from 'express-async-handler';
import userService from '../services/user.service.js';
import ApiResponse from '../utils/ApiResponse.js';

const getUsers = expressAsyncHandler(async (req, res) => {
  const users = await userService.getAllUsers();
  return ApiResponse.success(res, users, 'Users fetched');
});

const getUser = expressAsyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  return ApiResponse.success(res, user, 'User fetched');
});

export default { getUsers, getUser };
