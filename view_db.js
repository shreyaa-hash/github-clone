const mongoose = require('mongoose');
const User = require('./models/User');
const Repository = require('./models/Repository');
const Commit = require('./models/Commit');
const dotenv = require('dotenv');

dotenv.config();

const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/git-clone';

async function displayDatabase() {
  try {
    await mongoose.connect(mongoURI);
    console.log('Connected to MongoDB.\n');

    console.log('========================================');
    console.log('1. USERS COLLECTION');
    console.log('========================================');
    const users = await User.find({}, { password: 0 }); // Hide password hashes
    if (users.length === 0) {
      console.log('(Empty)');
    } else {
      users.forEach(user => {
        console.log(`ID: ${user._id}`);
        console.log(`Username: ${user.username}`);
        console.log(`Email: ${user.email}`);
        console.log(`Created At: ${user.createdAt}`);
        console.log('----------------------------------------');
      });
    }

    console.log('\n========================================');
    console.log('2. REPOSITORIES COLLECTION');
    console.log('========================================');
    const repos = await Repository.find({}).populate('owner', 'username');
    if (repos.length === 0) {
      console.log('(Empty)');
    } else {
      repos.forEach(repo => {
        console.log(`ID: ${repo._id}`);
        console.log(`Name: ${repo.name}`);
        console.log(`Owner: ${repo.owner ? repo.owner.username : 'Unknown'}`);
        console.log(`Visibility: ${repo.isPrivate ? 'Private' : 'Public'}`);
        console.log(`Description: ${repo.description}`);
        console.log(`Created At: ${repo.createdAt}`);
        console.log('----------------------------------------');
      });
    }

    console.log('\n========================================');
    console.log('3. COMMITS COLLECTION');
    console.log('========================================');
    const commits = await Commit.find({}).populate('repository', 'name');
    if (commits.length === 0) {
      console.log('(Empty)');
    } else {
      commits.forEach(commit => {
        console.log(`Commit ID (SHA): ${commit.commitId}`);
        console.log(`Message: "${commit.message}"`);
        console.log(`Repo: ${commit.repository ? commit.repository.name : 'Unknown'}`);
        console.log(`Date: ${commit.date}`);
        console.log(`Files Stored: ${commit.files.length}`);
        commit.files.forEach(file => {
          console.log(`  - File Path: ${file.path}`);
          console.log(`    Content (snippet): ${file.content.substring(0, 100).replace(/\n/g, '\\n')}${file.content.length > 100 ? '...' : ''}`);
        });
        console.log('----------------------------------------');
      });
    }

  } catch (err) {
    console.error('Error displaying database:', err);
  } finally {
    await mongoose.connection.close();
    console.log('\nDatabase connection closed.');
  }
}

displayDatabase();
