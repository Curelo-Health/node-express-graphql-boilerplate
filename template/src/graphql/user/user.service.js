/**
 * GraphQL-facing service for the User domain.
 *
 * User already has a REST controller, so the real business logic lives once
 * in src/services/user.service.js. This file just re-exports it so the
 * graphql/user/ folder stays self-contained (schema + resolvers + service
 * together) without duplicating logic between REST and GraphQL.
 */
import userService from '../../services/user.service.js';

export default userService;
