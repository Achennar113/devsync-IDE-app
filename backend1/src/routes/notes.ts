import express, { Router, Response } from 'express';
import Note from '../models/Notes';
import { authenticate, AuthRequest } from '../middleware/auth';

const router: Router = express.Router();

// Create note
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { workspaceId, title, content } = req.body;
    const note = await Note.create({
      workspaceId,
      title,
      content,
      author: req.user._id
    });
    res.status(201).json(note);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Get notes for workspace
router.get('/workspace/:workspaceId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const notes = await Note.find({ workspaceId: req.params.workspaceId })
      .populate('author', 'username email')
      .sort({ createdAt: -1 });
    res.json(notes);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Update note
router.put('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { title, content } = req.body;
    const note = await Note.findByIdAndUpdate(
      req.params.id,
      { title, content, updatedAt: new Date() },
      { new: true }
    );
    res.json(note);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Delete note
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await Note.findByIdAndDelete(req.params.id);
    res.json({ message: 'Note deleted' });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;