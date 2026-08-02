import UserModel from '../models/user.model.js';

/**
 * Business logic lives here. Controllers and GraphQL resolvers
 * both call into services — never touch models directly from either.
 */
const getAllUsers = async () => {
  return UserModel.findAll();
};

const getUserById = async (id) => {
  return UserModel.findById(id);
};

export default { getAllUsers, getUserById };
