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

async function pushRepo() {
  const repoPath = path.resolve(process.cwd(), '.shreyagit');
  const configPath = path.join(repoPath, 'config.json');
  const tokenPath = path.join(repoPath, 'token.json');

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

    // Check or Prompt for auth token
    let token = "";
    try {
      const tokenData = await fs.readFile(tokenPath, 'utf8');
      token = JSON.parse(tokenData).token;
    } catch {
      token = "";
    }

    if (!token) {
      console.log(`\nAuthentication required for pushing to ${config.username}/${config.repoName}`);
      const identity = await askQuestion("Username or Email: ");
      const password = await askQuestion("Password: "); // Simple input for simplicity

      try {
        console.log("Logging in...");
        const response = await axios.post(`${config.remote}/api/auth/signin`, { identity, password });
        token = response.data.token;
        await fs.writeFile(tokenPath, JSON.stringify({ token }));
        console.log("Login successful! Token saved.");
      } catch (err) {
        console.error("Login failed:", err.response ? err.response.data.message : err.message);
        return;
      }
    }

    // Read local commits
    const commitsPath = path.join(repoPath, 'commits');
    const commitDirs = await fs.readdir(commitsPath);
    const commitsPayload = [];

    for (const dirName of commitDirs) {
      const commitDir = path.join(commitsPath, dirName);
      const stat = await fs.stat(commitDir);
      if (!stat.isDirectory()) continue;

      try {
        const metadataFile = path.join(commitDir, 'commit.json');
        const metadataContent = await fs.readFile(metadataFile, 'utf8');
        const metadata = JSON.parse(metadataContent);

        // Gather all files in this commit
        const commitFiles = await getFilesRecursively(commitDir);
        const filesData = [];

        for (const file of commitFiles) {
          const relativePath = path.relative(commitDir, file);
          if (relativePath === 'commit.json') continue;

          const content = await fs.readFile(file, 'utf8');
          filesData.push({
            path: relativePath,
            content: content
          });
        }

        commitsPayload.push({
          commitId: metadata.commitId,
          message: metadata.message,
          date: metadata.date,
          files: filesData
        });
      } catch (err) {
        console.warn(`Warning: Skipping invalid commit directory ${dirName}:`, err.message);
      }
    }

    if (commitsPayload.length === 0) {
      console.log("No commits found to push.");
      return;
    }

    console.log(`Pushing ${commitsPayload.length} commit(s) to remote...`);
    const pushResponse = await axios.post(
      `${config.remote}/api/repos/${config.username}/${config.repoName}/push`,
      { commits: commitsPayload },
      { headers: { Authorization: `Bearer ${token}` } }
    );

    console.log("Server Response:", pushResponse.data.message);
    if (pushResponse.data.syncedCount !== undefined) {
      console.log(`Synced ${pushResponse.data.syncedCount} new commit(s) successfully!`);
    }
  } catch (err) {
    console.error("Error during push operation:", err.response ? err.response.data.message : err.message);
  }
}

module.exports = { pushRepo };