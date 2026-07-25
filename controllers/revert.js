const fs = require('fs').promises;
const path = require('path');

async function getFilesRecursively(dir) {
  let results = [];
  const list = await fs.readdir(dir, { withFileTypes: true });
  for (const file of list) {
    const res = path.resolve(dir, file.name);
    if (file.isDirectory()) {
      results = results.concat(await getFilesRecursively(res));
    } else {
      results.push(res);
    }
  }
  return results;
}

async function revertRepo(commitId) {
  const repoPath = path.resolve(process.cwd(), '.shreyagit');
  const commitsPath = path.join(repoPath, 'commits');
  const commitDir = path.join(commitsPath, commitId);

  try {
    // Check if repo exists
    try {
      await fs.access(repoPath);
    } catch {
      console.error("Error: Not a ShreyaGit repository.");
      return;
    }

    // Check if commit exists
    try {
      await fs.access(commitDir);
    } catch {
      console.error(`Error: Commit ${commitId} not found.`);
      return;
    }

    // Get all files in this commit
    const files = await getFilesRecursively(commitDir);

    console.log(`Reverting working directory to commit ${commitId}...`);

    for (const file of files) {
      const relativePath = path.relative(commitDir, file);

      // Skip the metadata file
      if (relativePath === 'commit.json') continue;

      const targetPath = path.join(process.cwd(), relativePath);

      // Ensure directory exists in working folder
      await fs.mkdir(path.dirname(targetPath), { recursive: true });
      await fs.copyFile(file, targetPath);
      console.log(`Restored: ${relativePath}`);
    }

    console.log(`Successfully reverted to commit ${commitId}`);
  } catch (err) {
    console.error("Error reverting repository:", err);
  }
}

module.exports = { revertRepo };