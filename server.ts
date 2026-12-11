import express from 'express';
import fs from 'fs';
import path from 'path';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';

const execFileAsync = promisify(execFile);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, 'dsa_project');

const ALLOWED_FOLDERS = new Set([
  'dataset',
  '01_Bubble_Sort',
  '02_Selection_Sort',
  '03_Insertion_Sort',
  '04_Merge_Sort',
  '05_Quick_Sort',
  '06_Heap_Sort',
  '07_Binary_Search',
  '08_BST_Search',
]);

function readHeadAndTailCsv(filePath: string, headCount = 10, tailCount = 5): {
  header: string[];
  headRows: string[][];
  tailRows: string[][];
  totalSizeBytes: number;
} {
  const stats = fs.statSync(filePath);
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/).filter((l) => l.length > 0);
  const header = lines.length > 0 ? lines[0].split(',') : [];
  const dataLines = lines.slice(1);
  const headRows = dataLines.slice(0, headCount).map((l) => l.split(','));
  const tailRows =
    dataLines.length > headCount
      ? dataLines.slice(-tailCount).map((l) => l.split(','))
      : [];
  return {
    header,
    headRows,
    tailRows,
    totalSizeBytes: stats.size,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/summary', (_req, res) => {
    try {
      const summaryPath = path.join(PROJECT_ROOT, 'benchmark_summary.json');
      const summary = JSON.parse(fs.readFileSync(summaryPath, 'utf8'));

      const folders = Array.from(ALLOWED_FOLDERS).map((folderId) => {
        const folderPath = path.join(PROJECT_ROOT, folderId);
        const files = fs
          .readdirSync(folderPath)
          .filter((f) => !f.endsWith('.class'))
          .map((name) => {
            const st = fs.statSync(path.join(folderPath, name));
            return { name, sizeBytes: st.size };
          });
        return { folderId, files };
      });

      res.json({ summary, folders });
    } catch (err) {
      res.status(500).json({ error: 'Failed to load benchmark summary.' });
    }
  });

  app.get('/api/folder/:folderId', (req, res) => {
    const { folderId } = req.params;
    if (!ALLOWED_FOLDERS.has(folderId)) {
      res.status(400).json({ error: 'Invalid folder identifier.' });
      return;
    }

    try {
      const folderPath = path.join(PROJECT_ROOT, folderId);
      const entries = fs.readdirSync(folderPath).filter((f) => !f.endsWith('.class'));

      let javaFileName: string | null = null;
      let javaCode: string | null = null;
      let logFileName: string | null = null;
      let logContent: string | null = null;
      let csvFileName: string | null = null;
      let csvPreview: ReturnType<typeof readHeadAndTailCsv> | null = null;

      for (const name of entries) {
        const fullPath = path.join(folderPath, name);
        if (name.endsWith('.java')) {
          javaFileName = name;
          javaCode = fs.readFileSync(fullPath, 'utf8');
        } else if (name.endsWith('.txt')) {
          logFileName = name;
          logContent = fs.readFileSync(fullPath, 'utf8');
        } else if (name.endsWith('.csv')) {
          csvFileName = name;
          csvPreview = readHeadAndTailCsv(fullPath, 10, 5);
        }
      }

      const files = entries.map((name) => {
        const st = fs.statSync(path.join(folderPath, name));
        return { name, sizeBytes: st.size };
      });

      res.json({
        folderId,
        files,
        javaFileName,
        javaCode,
        logFileName,
        logContent,
        csvFileName,
        csvPreview,
      });
    } catch (err) {
      res.status(500).json({ error: 'Failed to inspect folder.' });
    }
  });

  app.get('/api/report', (_req, res) => {
    try {
      const reportPath = path.join(PROJECT_ROOT, 'Project_Report.md');
      const markdown = fs.readFileSync(reportPath, 'utf8');
      res.json({ markdown });
    } catch (err) {
      res.status(500).json({ error: 'Failed to load project report.' });
    }
  });

  app.get('/api/download-zip', (_req, res) => {
    const zipPath = path.resolve(__dirname, 'dsa_project.zip');
    if (!fs.existsSync(zipPath)) {
      res.status(404).json({ error: 'Archive not found.' });
      return;
    }
    res.download(zipPath, 'dsa_project.zip');
  });

  app.get('/api/download/:folderId/:fileName', (req, res) => {
    const { folderId, fileName } = req.params;

    if (folderId === 'root' && fileName === 'Project_Report.md') {
      res.download(path.join(PROJECT_ROOT, 'Project_Report.md'), 'Project_Report.md');
      return;
    }

    if (!ALLOWED_FOLDERS.has(folderId)) {
      res.status(400).json({ error: 'Invalid folder.' });
      return;
    }

    const safeName = path.basename(fileName);
    if (safeName !== fileName || safeName.endsWith('.class')) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }

    const fullPath = path.resolve(PROJECT_ROOT, folderId, safeName);
    if (!fullPath.startsWith(PROJECT_ROOT + path.sep) || !fs.existsSync(fullPath)) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }

    res.download(fullPath, safeName);
  });

  function findColumnIndex(header: string, columnName: string): number {
    const cols = header.split(',');
    for (let i = 0; i < cols.length; i++) {
      if (cols[i].trim().toLowerCase() === columnName.toLowerCase()) {
        return i;
      }
    }
    throw new Error(`Column not found: ${columnName}`);
  }

  function runNodeBinarySearch(sortedInputPath: string, target: number): string {
    const totalStart = process.hrtime.bigint();
    const readStart = process.hrtime.bigint();
    const content = fs.readFileSync(sortedInputPath, 'utf8');
    const lines = content.split(/\r?\n/);
    const header = lines[0];
    if (!header) {
      throw new Error(`Empty CSV file: ${sortedInputPath}`);
    }
    const colIdx = findColumnIndex(header, 'Population Density (people/km²)');
    const salaries: number[] = [];
    const rows: string[] = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line) continue;
      const parts = line.split(',');
      salaries.push(Number.parseInt(parts[colIdx].trim(), 10));
      rows.push(line);
    }
    const readEnd = process.hrtime.bigint();

    const n = salaries.length;
    const searchStart = process.hrtime.bigint();

    let low = 0;
    let high = n - 1;
    let foundIdx = -1;
    while (low <= high) {
      const mid = low + ((high - low) >> 1);
      if (salaries[mid] === target) {
        foundIdx = mid;
        break;
      } else if (salaries[mid] < target) {
        low = mid + 1;
      } else {
        high = mid - 1;
      }
    }

    let firstIdx = -1;
    let lastIdx = -1;
    if (foundIdx !== -1) {
      low = 0;
      high = n - 1;
      while (low <= high) {
        const mid = low + ((high - low) >> 1);
        if (salaries[mid] === target) {
          firstIdx = mid;
          high = mid - 1;
        } else if (salaries[mid] < target) {
          low = mid + 1;
        } else {
          high = mid - 1;
        }
      }

      low = 0;
      high = n - 1;
      while (low <= high) {
        const mid = low + ((high - low) >> 1);
        if (salaries[mid] === target) {
          lastIdx = mid;
          low = mid + 1;
        } else if (salaries[mid] < target) {
          low = mid + 1;
        } else {
          high = mid - 1;
        }
      }
    }

    const searchEnd = process.hrtime.bigint();
    const totalEnd = process.hrtime.bigint();

    const readMs = Number(readEnd - readStart) / 1_000_000;
    const searchUs = Number(searchEnd - searchStart) / 1_000;
    const searchMs = searchUs / 1_000;
    const totalMs = Number(totalEnd - totalStart) / 1_000_000;
    const count = foundIdx !== -1 ? lastIdx - firstIdx + 1 : 0;

    const out: string[] = [
      '=== Binary Search Results ===',
      `Sorted File    : ${sortedInputPath}`,
      'Search Column  : Population Density (people/km²)',
      `Total Records  : ${n}`,
      '',
    ];

    if (foundIdx !== -1) {
      out.push(
        `Target: ${String(target).padEnd(8)} | FOUND     | Index: ${String(foundIdx).padEnd(6)} | Range: [${firstIdx}..${lastIdx}] | Matches: ${String(count).padEnd(5)} | Time: ${searchUs.toFixed(3)} us | Sample: ${rows[firstIdx]}`
      );
    } else {
      out.push(
        `Target: ${String(target).padEnd(8)} | NOT FOUND | Matches: 0     | Time: ${searchUs.toFixed(3)} us`
      );
    }

    out.push(
      '',
      `File Read Time                 : ${readMs.toFixed(3)} ms`,
      `Binary Search Time (all 1)    : ${searchMs.toFixed(4)} ms (${searchUs.toFixed(2)} us)`,
      `Total Time (incl. file read)   : ${totalMs.toFixed(3)} ms (${(totalMs / 1000).toFixed(3)} s)`
    );

    return out.join('\n') + '\n';
  }

  function runNodeBstSearch(inputPath: string, target: number): string {
    interface BstNode {
      salaryUsd: number;
      count: number;
      sampleRow: string;
      left: BstNode | null;
      right: BstNode | null;
    }

    const totalStart = process.hrtime.bigint();
    const readStart = process.hrtime.bigint();
    const content = fs.readFileSync(inputPath, 'utf8');
    const lines = content.split(/\r?\n/);
    const header = lines[0];
    if (!header) {
      throw new Error(`Empty CSV file: ${inputPath}`);
    }
    const colIdx = findColumnIndex(header, 'Population Density (people/km²)');
    const salaries: number[] = [];
    const rows: string[] = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (!line) continue;
      const parts = line.split(',');
      salaries.push(Number.parseInt(parts[colIdx].trim(), 10));
      rows.push(line);
    }
    const readEnd = process.hrtime.bigint();

    const buildStart = process.hrtime.bigint();
    let root: BstNode | null = null;
    let uniqueNodes = 0;
    const totalRecords = salaries.length;

    for (let i = 0; i < totalRecords; i++) {
      const salaryUsd = salaries[i];
      const row = rows[i];
      if (root === null) {
        root = { salaryUsd, count: 1, sampleRow: row, left: null, right: null };
        uniqueNodes++;
        continue;
      }
      let curr: BstNode = root;
      while (true) {
        if (salaryUsd === curr.salaryUsd) {
          curr.count++;
          break;
        } else if (salaryUsd < curr.salaryUsd) {
          if (curr.left === null) {
            curr.left = { salaryUsd, count: 1, sampleRow: row, left: null, right: null };
            uniqueNodes++;
            break;
          }
          curr = curr.left;
        } else {
          if (curr.right === null) {
            curr.right = { salaryUsd, count: 1, sampleRow: row, left: null, right: null };
            uniqueNodes++;
            break;
          }
          curr = curr.right;
        }
      }
    }
    const buildEnd = process.hrtime.bigint();

    let height = 0;
    if (root !== null) {
      let level: BstNode[] = [root];
      while (level.length > 0) {
        height++;
        const next: BstNode[] = [];
        for (let i = 0; i < level.length; i++) {
          const node = level[i];
          if (node.left) next.push(node.left);
          if (node.right) next.push(node.right);
        }
        level = next;
      }
    }

    const searchStart = process.hrtime.bigint();
    let curr = root;
    let foundNode: BstNode | null = null;
    while (curr !== null) {
      if (target === curr.salaryUsd) {
        foundNode = curr;
        break;
      } else if (target < curr.salaryUsd) {
        curr = curr.left;
      } else {
        curr = curr.right;
      }
    }
    const searchEnd = process.hrtime.bigint();
    const totalEnd = process.hrtime.bigint();

    const readMs = Number(readEnd - readStart) / 1_000_000;
    const buildMs = Number(buildEnd - buildStart) / 1_000_000;
    const searchUs = Number(searchEnd - searchStart) / 1_000;
    const searchMs = searchUs / 1_000;
    const totalMs = Number(totalEnd - totalStart) / 1_000_000;

    const out: string[] = [
      '=== Binary Search Tree (BST) Search Results ===',
      `Input File       : ${inputPath}`,
      'Search Column    : Population Density (people/km²)',
      `Records Inserted : ${totalRecords}`,
      `Unique BST Nodes : ${uniqueNodes}`,
      `BST Height       : ${height}`,
      '',
    ];

    if (foundNode !== null) {
      out.push(
        `Target: ${String(target).padEnd(8)} | FOUND     | Matches: ${String(foundNode.count).padEnd(5)} | Time: ${searchUs.toFixed(3)} us | Sample: ${foundNode.sampleRow}`
      );
    } else {
      out.push(
        `Target: ${String(target).padEnd(8)} | NOT FOUND | Matches: 0     | Time: ${searchUs.toFixed(3)} us`
      );
    }

    out.push(
      '',
      `File Read Time                 : ${readMs.toFixed(3)} ms`,
      `BST Build Time                 : ${buildMs.toFixed(3)} ms`,
      `BST Search Time (all 1)       : ${searchMs.toFixed(4)} ms (${searchUs.toFixed(2)} us)`,
      `Total Time (read+build+search) : ${totalMs.toFixed(3)} ms (${(totalMs / 1000).toFixed(3)} s)`
    );

    return out.join('\n') + '\n';
  }

  app.post('/api/live-search', async (req, res) => {
    const rawSalary = req.body?.salary;
    const salaryNum = Number(rawSalary);
    if (!Number.isInteger(salaryNum) || salaryNum < 0 || salaryNum > 50000000) {
      res.status(400).json({ error: 'Enter a valid integer Population Density (people/km²) (0 to 50,000,000).' });
      return;
    }

    const targetArg = String(salaryNum);
    const sortedCsv = path.join(PROJECT_ROOT, '04_Merge_Sort', 'sorted_location_merge.csv');
    const rawCsv = path.join(PROJECT_ROOT, 'dataset', 'Location_Intelligence_Cybersecurity_2025.csv');

    try {
      const [binOut, bstOut] = await Promise.all([
        execFileAsync('java', ['-cp', path.join(PROJECT_ROOT, '07_Binary_Search'), 'BinarySearch', sortedCsv, targetArg], {
          timeout: 15000,
        }),
        execFileAsync('java', ['-cp', path.join(PROJECT_ROOT, '08_BST_Search'), 'BSTSearch', rawCsv, targetArg], {
          timeout: 15000,
        }),
      ]);

      res.json({
        target: salaryNum,
        binarySearchOutput: binOut.stdout,
        bstSearchOutput: bstOut.stdout,
      });
    } catch {
      try {
        const binarySearchOutput = runNodeBinarySearch(sortedCsv, salaryNum);
        const bstSearchOutput = runNodeBstSearch(rawCsv, salaryNum);
        res.json({
          target: salaryNum,
          binarySearchOutput,
          bstSearchOutput,
        });
      } catch (fallbackErr) {
        res.status(500).json({ error: 'Live search execution failed.' });
      }
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
