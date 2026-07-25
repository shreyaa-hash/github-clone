const express = require('express');
const router = express.Router();
const repoController = require('../controllers/repoController');
const auth = require('../middlewares/auth');

router.post('/', auth, repoController.createRepo);
router.get('/', auth, repoController.listRepos);
router.get('/:username/:repoName', repoController.getRepoDetails);
router.post('/:username/:repoName/push', auth, repoController.pushCommits);
router.get('/:username/:repoName/pull', repoController.pullCommits);

module.exports = router;
