import { Router } from 'express';
import type { AuthService } from './auth.service.js';

export function authRoutes(auth: AuthService) {
  const router = Router();
  router.post('/register', (req, res) => {
    res.status(201).json(auth.register(req.body));
  });
  router.post('/login', (req, res) => {
    res.json(auth.login(req.body, req.ip));
  });
  return router;
}
