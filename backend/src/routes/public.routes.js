import { Router } from 'express';
import { getCv } from '../services/cv.service.js';
import { ah } from '../middleware/error.js';

const router = Router();

/** Toàn bộ dữ liệu CV cho trang công khai (chế độ Supabase) */
router.get(
  '/cv',
  ah(async (req, res) => {
    res.set('Cache-Control', 'no-cache');
    res.json(await getCv());
  })
);

export default router;
