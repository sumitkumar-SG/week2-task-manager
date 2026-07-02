import { authService } from "../services/auth.service.js";
import { sendData } from "../lib/response.js";
import { notFound } from "../lib/http-error.js";

/**
 * Auth controller: translates HTTP <-> service calls. Handlers `throw` on
 * failure; the asyncHandler wrapper + global error handler take care of the rest.
 */
export const authController = {
  async register(req, res) {
    const result = await authService.register(req.body ?? {});
    sendData(res, 201, result);
  },

  async login(req, res) {
    const result = await authService.login(req.body ?? {});
    sendData(res, 200, result);
  },

  async me(req, res) {
    const user = await authService.getById(req.user.id);
    if (!user) throw notFound("User not found");
    sendData(res, 200, user);
  },
};
