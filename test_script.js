const fs = require('fs').promises;
const path = require('path');
const { exec } = require('child_process');
const axios = require('axios');

const testDir = path.resolve(__dirname, 'test_repo');
const cliPath = path.resolve(__dirname, 'index.js');

function runCmd(cmd, cwd) {
  return new Promise((resolve, reject) => {
    exec(cmd, { cwd }, (err, stdout, stderr) => {
      if (err) {
        console.error(`Error running command "${cmd}":`, stderr);
        return reject(err);
      }
      console.log(`Command "${cmd}" Output:\n`, stdout);
      resolve(stdout);
    });
  });
}

async function startTest() {
  try {
    // 1. Recreate clean test directory
    await fs.rm(testDir, { recursive: true, force: true });
    await fs.mkdir(testDir, { recursive: true });
    console.log(`Created test directory: ${testDir}`);

    // 2. Initialize ShreyaGit repository
    console.log("Initializing repo...");
    await runCmd(`node "${cliPath}" init`, testDir);

    // 3. Write config.json
    console.log("Writing config.json...");
    const configPath = path.join(testDir, '.shreyagit', 'config.json');
    const config = {
      remote: "http://localhost:5000",
      username: "shreya_dev",
      repoName: "test-repo"
    };
    await fs.writeFile(configPath, JSON.stringify(config, null, 2));

    // 4. Authenticate to get token
    console.log("Authenticating with server...");
    const authRes = await axios.post("http://localhost:5000/api/auth/signin", {
      identity: "shreya_dev",
      password: "password123"
    });
    const token = authRes.data.token;
    console.log("Token obtained successfully.");

    // 5. Write token.json
    const tokenPath = path.join(testDir, '.shreyagit', 'token.json');
    await fs.writeFile(tokenPath, JSON.stringify({ token }, null, 2));

    // 6. Create test files
    console.log("Creating test files...");
    await fs.writeFile(path.join(testDir, 'readme.md'), "# Hello Git Clone\nThis repository is pushed via the custom CLI!");
    await fs.writeFile(path.join(testDir, 'app.js'), "console.log('Hello from ShreyaGit clone!');");

    // 7. Add files
    console.log("Staging readme.md...");
    await runCmd(`node "${cliPath}" add readme.md`, testDir);
    console.log("Staging app.js...");
    await runCmd(`node "${cliPath}" add app.js`, testDir);

    // 8. Commit files
    console.log("Committing changes...");
    await runCmd(`node "${cliPath}" commit "Initial commit from CLI!"`, testDir);

    // 9. Push changes to remote
    console.log("Pushing commits to remote...");
    await runCmd(`node "${cliPath}" push`, testDir);

    console.log("\n--- E2E TEST COMPLETED SUCCESSFULLY ---");
  } catch (err) {
    console.error("Test failed with error:", err.message);
  }
}

startTest();
