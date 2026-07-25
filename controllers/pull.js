const fs = require('fs').promises;
const path = require('path');
const axios = require('axios');
const readline = require('readline');

function askQuestion(query) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => rl.question(query, (ans) => {
    rl.close();
    resolve(ans);
  }));
}

async function pullRepo() {
  const repoPath = path.resolve(process.cwd(), '.shreyagit');
  const configPath = path.join(repoPath, 'config.json');

  try {
    // Check if repo exists
    try {
      await fs.access(repoPath);
    } catch {
      console.error("Error: Not a ShreyaGit repository (run 'init' first)");
      return;
    }

    // Load or create config
    let config = {};
    try {
      const configData = await fs.readFile(configPath, 'utf8');
      config = JSON.parse(configData);
    } catch {
      config = { remote: "", username: "", repoName: "" };
    }

    if (!config.remote || !config.username || !config.repoName) {
      console.log("Remote configuration is incomplete. Please provide remote details:");
      config.remote = await askQuestion("Remote server URL (e.g. http://localhost:5000): ");
      if (!config.remote) config.remote = "http://localhost:5000";
      config.username = await askQuestion("Remote owner username: ");
      config.repoName = await askQuestion("Remote repository name: ");

      await fs.writeFile(configPath, JSON.stringify(config, null, 2));
      console.log("Configuration updated successfully.");
    }

    console.log(`Pulling updates from remote repository ${config.username}/${config.repoName}...`);
    const response = await axios.get(`${config.remote}/api/repos/${config.username}/${config.repoName}/pull`);
    const remoteCommits = response.data.commits;

    if (!remoteCommits || remoteCommits.length === 0) {
      console.log("No commits found on remote server.");
      return;
    }

    const commitsPath = path.join(repoPath, 'commits');
    let pulledCount = 0;

    for (const commit of remoteCommits) {
      const { commitId, message, date, files } = commit;
      const commitDir = path.join(commitsPath, commitId);

      // Check if commit already exists locally
      let exists = false;
      try {
        await fs.access(commitDir);
        exists = true;
      } catch {
        exists = false;
      }

      if (!exists) {
        await fs.mkdir(commitDir, { recursive: true });

        // Write all files of the commit
        const relativeFilesList = [];
        for (const file of files) {
          const filePath = path.join(commitDir, file.path);
          await fs.mkdir(path.dirname(filePath), { recursive: true });
          await fs.writeFile(filePath, file.content);
          relativeFilesList.push(file.path);
        }

        // Write commit.json
        await fs.writeFile(
          path.join(commitDir, 'commit.json'),
          JSON.stringify({ commitId, message, date, files: relativeFilesList }, null, 2)
        );

        pulledCount++;
      }
    }

    console.log(`Pulled ${pulledCount} new commit(s) from remote.`);

    // Revert working directory to latest commit
    if (remoteCommits.length > 0) {
      const latestCommit = remoteCommits[remoteCommits.length - 1];
      console.log(`Syncing working directory to latest commit: ${latestCommit.commitId}...`);

      const latestCommitDir = path.join(commitsPath, latestCommit.commitId);
      for (const file of latestCommit.files) {
        const workingFilePath = path.join(process.cwd(), file.path);
        await fs.mkdir(path.dirname(workingFilePath), { recursive: true });
        await fs.writeFile(workingFilePath, file.content);
        console.log(`Synced: ${file.path}`);
      }
      console.log("Working directory is up to date.");
    }
  } catch (err) {
    console.error("Error pulling repository updates:", err.response ? err.response.data.message : err.message);
  }
}

module.exports = { pullRepo };