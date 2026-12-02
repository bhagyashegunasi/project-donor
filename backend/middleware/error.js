import { validationResult } from 'express-validator';
export const validate = (req, res, next) => {
  const e = validationResult(req);
  return e.isEmpty() ? next() : res.status(422).json({ message: 'Validation failed', errors: e.array().map(x => ({ field: x.path, msg: x.msg })) });
};
export const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);
export const errorHandler = (err, req, res, next) => {
  const code = err.code === 11000 ? 409 : err.name === 'ValidationError' ? 422 : err.status || 500;
  res.status(code).json({ message: err.code === 11000 ? 'Already exists' : err.message });
};
