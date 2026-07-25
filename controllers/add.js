const fs = require('fs').promises;
const path = require('path');

async function addRepo(filePath) {
  const repoPath = path.resolve(process.cwd(), '.shreyagit');
  const stagingPath = path.join(repoPath, 'staging');

  try {
    // Check if repository exists
    try {
      await fs.access(repoPath);
    } catch {
      console.error("Error: Not a ShreyaGit repository (run 'init' first)");
      return;
    }

    const absolutePath = path.resolve(filePath);
    // Check if the file exists
    try {
      await fs.access(absolutePath);
    } catch {
      console.error(`Error: File or directory '${filePath}' does not exist.`);
      return;
    }

    const stat = await fs.stat(absolutePath);
    if (stat.isDirectory()) {
      console.error("Error: Adding directories is not supported directly. Please specify a file path.");
      return;
    }

    const relativePath = path.relative(process.cwd(), absolutePath);
    
    // Guard against adding files outside the repository root
    if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
      console.error("Error: Cannot add files outside the repository directory.");
      return;
    }

    const targetStagingPath = path.join(stagingPath, relativePath);
    
    // Create necessary subdirectories in staging
    await fs.mkdir(path.dirname(targetStagingPath), { recursive: true });
    
    // Copy the file to the staging area
    await fs.copyFile(absolutePath, targetStagingPath);
    console.log(`Staged file: ${relativePath}`);
  } catch (err) {
    console.error("Error adding file to staging area:", err);
  }
}

module.exports = { addRepo };