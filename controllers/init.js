const fs = require('fs').promises;
const path = require('path');

async function initRepo() {
  const repoPath = path.resolve(process.cwd(), '.shreyagit');
  const commitsPath = path.join(repoPath, 'commits');
  const stagingPath = path.join(repoPath, 'staging');

  try {
    await fs.mkdir(repoPath, { recursive: true });
    await fs.mkdir(commitsPath, { recursive: true });
    await fs.mkdir(stagingPath, { recursive: true });
    
    // Default configuration: remote URL can be updated later
    const configPath = path.join(repoPath, 'config.json');
    try {
      await fs.access(configPath);
      console.log("Repository already initialized.");
    } catch {
      await fs.writeFile(
        configPath,
        JSON.stringify({ remote: "", username: "", repoName: "" }, null, 2)
      );
      console.log("Initialized empty ShreyaGit repository successfully");
    }
  } catch (err) {
    console.error("Error initializing repository:", err);
  }
}

module.exports = { initRepo };
