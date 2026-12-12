const express = require('express');
const router = express.Router();
const { getUsers, getUserById, createUser, updateUser, deleteUser, getAssignees } = require('../controllers/userController');
const { protect, requireRoles } = require('../middlewares/auth');

router.get('/assignees/list', protect, getAssignees);
router.route('/')
  .get(protect, requireRoles('Administrateur', 'Analyste Sécurité'), getUsers)
  .post(protect, requireRoles('Administrateur'), createUser);

router.route('/:id')
  .get(protect, getUserById)
  .put(protect, requireRoles('Administrateur'), updateUser)
  .delete(protect, requireRoles('Administrateur'), deleteUser);

module.exports = router;
