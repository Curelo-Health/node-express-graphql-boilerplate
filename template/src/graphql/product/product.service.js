/**
 * GraphQL-facing service for the Product domain.
 *
 * Product doesn't have a REST controller (GraphQL-only resource), so this
 * file IS the single source of business logic for it — mirrors the role
 * src/services/*.service.js plays for resources shared with REST.
 */
import ProductModel from '../../models/product.model.js';

const getAllProducts = async () => ProductModel.findAll();
const getProductById = async (id) => ProductModel.findById(id);

export default { getAllProducts, getProductById };
