const Repository = require('../models/Repository');
const Commit = require('../models/Commit');
const User = require('../models/User');

// Create repository
exports.createRepo = async (req, res) => {
  try {
    const { name, description, isPrivate } = req.body;
    if (!name) {
      return res.status(400).json({ message: 'Repository name is required' });
    }

    // Check if repository already exists for this user
    const existingRepo = await Repository.findOne({ owner: req.user, name });
    if (existingRepo) {
      return res.status(400).json({ message: 'Repository with this name already exists' });
    }

    const newRepo = new Repository({
      name,
      description,
      isPrivate: !!isPrivate,
      owner: req.user,
    });

    await newRepo.save();
    res.status(201).json({ message: 'Repository created successfully', repository: newRepo });
  } catch (err) {
    console.error('Create repo error:', err);
    res.status(500).json({ message: 'Server error creating repository' });
  }
};

// List repositories of user
exports.listRepos = async (req, res) => {
  try {
    const repos = await Repository.find({ owner: req.user }).populate('owner', 'username email');
    res.json(repos);
  } catch (err) {
    console.error('List repos error:', err);
    res.status(500).json({ message: 'Server error listing repositories' });
  }
};

// Get repo details, commits, files
exports.getRepoDetails = async (req, res) => {
  try {
    const { username, repoName } = req.params;

    // Find owner
    const owner = await User.findOne({ username });
    if (!owner) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Find Repository
    const repo = await Repository.findOne({ owner: owner._id, name: repoName });
    if (!repo) {
      return res.status(404).json({ message: 'Repository not found' });
    }

    // Find all commits of this repository, sorted by date (latest first)
    const commits = await Commit.find({ repository: repo._id }).sort({ date: -1 });

    res.json({
      repository: repo,
      owner: {
        username: owner.username,
        email: owner.email,
      },
      commits,
    });
  } catch (err) {
    console.error('Get repo details error:', err);
    res.status(500).json({ message: 'Server error fetching repository details' });
  }
};

// Push commits (Sync local commits to remote DB)
exports.pushCommits = async (req, res) => {
  try {
    const { username, repoName } = req.params;
    const { commits } = req.body; // Array of commits: { commitId, message, date, files: [{ path, content }] }

    if (!commits || !Array.isArray(commits)) {
      return res.status(400).json({ message: 'Commits payload must be an array' });
    }

    // Verify repository owner matching token
    const owner = await User.findOne({ username });
    if (!owner || owner._id.toString() !== req.user) {
      return res.status(403).json({ message: 'Unauthorized repository access' });
    }

    const repo = await Repository.findOne({ owner: owner._id, name: repoName });
    if (!repo) {
      return res.status(404).json({ message: 'Repository not found' });
    }

    let syncedCount = 0;
    for (const remoteCommit of commits) {
      const { commitId, message, date, files } = remoteCommit;

      // Check if commit already exists
      const existingCommit = await Commit.findOne({ commitId });
      if (!existingCommit) {
        const newCommit = new Commit({
          commitId,
          message,
          date: date ? new Date(date) : new Date(),
          repository: repo._id,
          files: files || [],
        });
        await newCommit.save();
        syncedCount++;
      }
    }

    res.json({ message: 'Sync complete', syncedCount });
  } catch (err) {
    console.error('Push commits error:', err);
    res.status(500).json({ message: 'Server error pushing commits' });
  }
};

// Pull commits (Sync remote commits to local CLI)
exports.pullCommits = async (req, res) => {
  try {
    const { username, repoName } = req.params;

    // Find owner
    const owner = await User.findOne({ username });
    if (!owner) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Find repository
    const repo = await Repository.findOne({ owner: owner._id, name: repoName });
    if (!repo) {
      return res.status(404).json({ message: 'Repository not found' });
    }

    // Get all commits, sorted oldest to newest (so local can replay them in order)
    const commits = await Commit.find({ repository: repo._id }).sort({ date: 1 });

    res.json({ commits });
  } catch (err) {
    console.error('Pull commits error:', err);
    res.status(500).json({ message: 'Server error pulling commits' });
  }
};
