import { Router } from 'express';
import { exec } from 'child_process';
import fs from 'fs';
import path from 'path';
import { v4 as uuid } from 'uuid';

const router = Router();

const TEMP_DIR = path.join(process.cwd(), 'temp');

// ensure temp folder exists
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR);
}

router.post('/', async (req, res) => {
  const { language, code } = req.body;

  if (!language || !code) {
    return res.status(400).json({ error: 'Language and code are required' });
  }

  const jobId = uuid();

  try {
    let command = '';
    let filePath = '';

    // 🟡 PYTHON
    if (language === 'python') {
      filePath = path.join(TEMP_DIR, `${jobId}.py`);
      fs.writeFileSync(filePath, code);
      command = `python "${filePath}"`;
    }

    // 🟡 JAVA (expects class Main)
    else if (language === 'java') {
      const javaDir = path.join(TEMP_DIR, jobId);
      fs.mkdirSync(javaDir);

      filePath = path.join(javaDir, 'Main.java');
      fs.writeFileSync(filePath, code);

      command = `javac Main.java && java Main`;
    }

    else {
      return res.status(400).json({ error: 'Unsupported language' });
    }

    exec(command, { cwd: path.dirname(filePath), timeout: 5000 }, (err, stdout, stderr) => {
      if (err) {
        return res.json({ output: stderr || err.message });
      }

      res.json({ output: stdout });
    });

  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
