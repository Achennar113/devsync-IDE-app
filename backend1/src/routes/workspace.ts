import express, { Router, Response } from 'express';
import Workspace from '../models/Workspace';
import { authenticate, AuthRequest } from '../middleware/auth';

const router: Router = express.Router();

// Create workspace
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { name } = req.body;
    const workspace = await Workspace.create({
      name,
      owner: req.user._id,
      collaborators: [req.user._id]
    });
    res.status(201).json(workspace);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Get user workspaces
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const workspaces = await Workspace.find({
      collaborators: req.user._id
    }).populate('owner', 'username email');
    res.json(workspaces);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Get workspace by ID
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const workspace = await Workspace.findById(req.params.id)
      .populate('owner', 'username email')
      .populate('collaborators', 'username email');
    
    if (!workspace) {
      return res.status(404).json({ message: 'Workspace not found' });
    }
    
    res.json(workspace);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Update workspace code
router.put('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { code } = req.body;
    const workspace = await Workspace.findByIdAndUpdate(
      req.params.id,
      { code, updatedAt: new Date() },
      { new: true }
    );
    res.json(workspace);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;