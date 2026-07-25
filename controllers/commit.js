const fs = require("fs").promises;
const path = require("path");
const { v4: uuidv4 } = require("uuid");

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

async function commitRepo(message) {
  const repoPath = path.resolve(process.cwd(), '.shreyagit');
  const stagingPath = path.join(repoPath, 'staging');
  const commitsPath = path.join(repoPath, 'commits');

  try {
    // Check if repository exists
    try {
      await fs.access(repoPath);
    } catch {
      console.error("Error: Not a ShreyaGit repository (run 'init' first)");
      return;
    }

    // Check if staging path exists
    try {
      await fs.access(stagingPath);
    } catch {
      await fs.mkdir(stagingPath, { recursive: true });
    }

    const files = await getFilesRecursively(stagingPath);
    if (files.length === 0) {
      console.log("Nothing to commit, staging area is empty.");
      return;
    }

    const commitId = uuidv4();
    const commitDir = path.join(commitsPath, commitId);
    await fs.mkdir(commitDir, { recursive: true });

    const relativeFilesList = [];

    // Copy staged files to commit directory
    for (const file of files) {
      const relativePath = path.relative(stagingPath, file);
      const targetPath = path.join(commitDir, relativePath);

      await fs.mkdir(path.dirname(targetPath), { recursive: true });
      await fs.copyFile(file, targetPath);
      relativeFilesList.push(relativePath);
    }

    // Write commit metadata
    await fs.writeFile(
      path.join(commitDir, 'commit.json'),
      JSON.stringify(
        {
          commitId,
          message,
          date: new Date().toISOString(),
          files: relativeFilesList,
        },
        null,
        2
      )
    );

    // Clear staging area by recreating it
    await fs.rm(stagingPath, { recursive: true, force: true });
    await fs.mkdir(stagingPath, { recursive: true });

    console.log(`Commit ${commitId} created successfully with message: "${message}"`);
  } catch (err) {
    console.error("Error committing changes:", err);
  }
}

module.exports = { commitRepo };