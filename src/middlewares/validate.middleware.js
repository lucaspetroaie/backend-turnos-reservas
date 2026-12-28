import { ZodError } from "zod";

export const validate = ({ body, params, query } = {}) => {
  return (req, res, next) => {
    try {
      if (params) {
        req.params = params.parse(req.params);
      }
      if (query) {
        req.validatedQuery = query.parse(req.query);
      }
      if (body) {
        req.body = body.parse(req.body);
      }
      return next();
    } catch (error) {
      if (error instanceof ZodError) {
        const issues = error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message
        }));
        return res.status(400).json({
          status: "error",
          error: "Datos de entrada invalidos.",
          details: issues
        });
      }
      return next(error);
    }
  };
};
