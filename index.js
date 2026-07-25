const yargs = require('yargs');
const { hideBin } = require('yargs/helpers');

const { initRepo } = require('./controllers/init');
const { addRepo } = require('./controllers/add');
const { commitRepo } = require('./controllers/commit');
const { pushRepo } = require('./controllers/push');
const { pullRepo } = require('./controllers/pull');
const { revertRepo } = require('./controllers/revert');

yargs(hideBin(process.argv))
  .command('init', "Initialise a new repository", {}, initRepo)
  .command('add <file>', "Add a file to the repository", (yargs) => {
    yargs.positional('file', {
      describe: "File to be added",
      type: "string"
    });
  }, (argv) => {
    addRepo(argv.file);
  })
  .command('commit <message>', "Commit changes to the repository", (yargs) => {
    yargs.positional('message', {
      describe: "Commit message",
      type: "string"
    });
  }, (argv) => {
    commitRepo(argv.message);
  })
  .command('push', "Push changes to the remote repository", {}, pushRepo)
  .command('pull', "Pull changes from the remote repository", {}, pullRepo)
  .command('revert <commitId>', "Revert changes in the repository", (yargs) => {
    yargs.positional('commitId', {
      describe: "ID of the commit to revert",
      type: "string"
    });
  }, (argv) => {
    revertRepo(argv.commitId);
  })
  .demandCommand(1, "Please provide a valid command")
  .help()
  .argv;
