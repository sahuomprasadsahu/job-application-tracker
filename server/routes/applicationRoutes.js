import { Router } from 'express';
import auth from '../middleware/auth.js';
import upload from '../middleware/upload.js';
import * as c from '../controllers/applicationController.js';

const router = Router();
router.use(auth); // everything below needs a logged-in user

router.route('/').get(c.list).post(upload, c.create);
router.get('/stats', c.stats); // must stay above /:id
router.route('/:id').get(c.getOne).put(c.update).delete(c.remove);
router.route('/:id/resume').get(c.downloadResume).put(upload, c.replaceResume);

export default router;
