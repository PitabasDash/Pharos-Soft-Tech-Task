// const express = require('express');
// const router = express.Router();
// const User = require('../models/User.model');
// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');
// const authMiddleware = require('../middleware/authMiddleware');
// const checkPermission = require('../middleware/checkPermission');

// //  POST: Login
// router.post('/login', async (req, res) => {
//   const { email, password } = req.body;

//   try {
//     const user = await User.findOne({ email });
//     if (!user) return res.status(401).json({ message: 'Invalid email or password' });

//     const isMatch = await bcrypt.compare(password, user.password);
//     if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

//     const token = jwt.sign(
//       {
//         id: user._id,
//         role: user.role,
//         permissions: Object.fromEntries(user.permissions || {}),
//       },
//       process.env.JWT_SECRET || 'defaultsecret',
//       { expiresIn: '7d' }
//     );

//     res.status(200).json({
//       message: 'Login successful',
//       token,
//       user: {
//         _id: user._id,
//         email: user.email,
//         role: user.role,
//         permissions: user.permissions,
//       },
//     });
//   } catch (err) {
//     res.status(500).json({ error: 'Server error', details: err.message });
//   }
// });
// router.post('/create', authMiddleware, async (req, res) => {
//   try {
//     const { name, email, password, role = 'user', modulePermissions = [] } = req.body;

//     //  Only superadmin can create other users/admins
//     const creator = await User.findById(req.user.id);
//     if (!creator || creator.role !== 'superadmin') {
//       return res.status(403).json({ message: 'Only superadmin can create users/admins' });
//     }

//     //  Check if user already exists
//     const existing = await User.findOne({ email });
//     if (existing) {
//       return res.status(400).json({ message: 'User already exists' });
//     }

//     //  Transform modulePermissions to permissions Map
//     const permissions = {};
//     modulePermissions.forEach(entry => {
//       permissions[entry.module] = entry.permissions;
//     });

//     //  Hash password
//     const hashedPassword = await bcrypt.hash(password, 10);

//     //  Create and save user
//     const newUser = new User({
//       name,
//       email,
//       password: hashedPassword,
//       role,
//       permissions: new Map(
//         Object.entries(permissions).map(([mod, perms]) => [mod, new Map(Object.entries(perms))])
//       )
//     });

//     await newUser.save();

//     res.status(201).json({ message: 'User/Admin created successfully', user: newUser });
//   } catch (err) {
//     res.status(500).json({ error: 'User creation failed', details: err.message });
//   }
// });



// // 🔁 PUT: Update permissions
// router.put('/permissions/:id', authMiddleware, async (req, res) => {
//   try {
//     const updater = await User.findById(req.user.id);
//     if (updater.role !== 'superadmin') {
//       return res.status(403).json({ message: 'Only superadmin can update permissions' });
//     }

//     const updated = await User.findByIdAndUpdate(
//       req.params.id,
//       { permissions: new Map(Object.entries(req.body.permissions)) },
//       { new: true }
//     );

//     res.json({ message: 'Permissions updated', user: updated });
//   } catch (err) {
//     res.status(500).json({ error: 'Permission update failed', details: err.message });
//   }
// });

// // ✅ Protected routes using permission checks
// router.post('/add-data', authMiddleware, checkPermission('add'), (req, res) => {
//   res.json({ message: 'Add allowed' });
// });

// router.put('/update-data', authMiddleware, checkPermission('update'), (req, res) => {
//   res.json({ message: 'Update allowed' });
// });

// router.delete('/delete-data', authMiddleware, checkPermission('delete'), (req, res) => {
//   res.json({ message: 'Delete allowed' });
// });

// module.exports = router;
const express = require('express');
const router = express.Router();
const User = require('../models/User.model');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/authMiddleware');
const checkPermission = require('../middleware/checkPermission');

// ✅ Convert Map → plain JS object
const formatPermissions = (permMap) => {
  const obj = {};
  for (const [module, actions] of permMap || []) {
    obj[module] = Object.fromEntries(actions);
  }
  return obj;
};

// ✅ Ensure permissions are in plain object form
const normalizePermissions = (perms) => {
  if (perms instanceof Map) {
    const obj = {};
    for (const [key, val] of perms) {
      obj[key] = Object.fromEntries(val);
    }
    return obj;
  }
  return perms;
};

// 🔐 POST: Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: 'Invalid email or password' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Invalid email or password' });

    const permissionsObj = normalizePermissions(user.permissions || new Map());

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
        permissions: permissionsObj,
      },
      process.env.JWT_SECRET || 'defaultsecret',
      { expiresIn: '7d' }
    );

    res.status(200).json({
      message: 'Login successful',
      token,
      user: {
        _id: user._id,
        email: user.email,
        role: user.role,
        permissions: permissionsObj,
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error', details: err.message });
  }
});

// 👤 POST: Create User/Admin
router.post('/create', authMiddleware, async (req, res) => {
  try {
    const { name, email, password, role = 'user', modulePermissions = [] } = req.body;

    const creator = await User.findById(req.user.id);
    if (!creator) return res.status(401).json({ message: 'Creator not found' });

   const creatorPerms = normalizePermissions(creator.permissions || {});
const systemPerms = creatorPerms['system'] || {};

// 🔥 Defensive logic for both plain object or Map
const hasCreatePermission =
  creator.role === 'superadmin' ||
  systemPerms.canCreate === true ||
  systemPerms['canCreate'] === true;

if (!hasCreatePermission) {
  return res.status(403).json({ message: 'You are not allowed to create users/admins' });
}


    // ✅ Prevent creator from assigning higher permissions
    for (const entry of modulePermissions) {
      const mod = entry.module;
      const perms = entry.permissions || {};
      const creatorModulePerms = creatorPerms[mod] || {};

      for (const action of Object.keys(perms)) {
        if (perms[action] && !creatorModulePerms[action]) {
          return res.status(403).json({
            message: `Not allowed to assign '${action}' on '${mod}'`,
          });
        }
      }
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const formattedPermissions = {};
    modulePermissions.forEach(entry => {
      formattedPermissions[entry.module] = entry.permissions;
    });

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role,
      permissions: new Map(
        Object.entries(formattedPermissions).map(([mod, perms]) => [
          mod,
          new Map(Object.entries(perms)),
        ])
      ),
    });

    await newUser.save();
    res.status(201).json({ message: 'User/Admin created successfully', user: newUser });
  } catch (err) {
    res.status(500).json({ error: 'User creation failed', details: err.message });
  }
});

// 🔄 PUT: Update Permissions (superadmin only)
router.put('/permissions/:id', authMiddleware, async (req, res) => {
  try {
    const updater = await User.findById(req.user.id);
    if (!updater || updater.role !== 'superadmin') {
      return res.status(403).json({ message: 'Only superadmin can update permissions' });
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      {
        permissions: new Map(
          Object.entries(req.body.permissions).map(([mod, perms]) => [
            mod,
            new Map(Object.entries(perms)),
          ])
        ),
      },
      { new: true }
    );

    res.json({ message: 'Permissions updated', user: updated });
  } catch (err) {
    res.status(500).json({ error: 'Permission update failed', details: err.message });
  }
});

// ✅ Protected routes for testing
router.post('/add-data', authMiddleware, checkPermission('formData', 'add'), (req, res) => {
  res.json({ message: 'Add allowed' });
});

router.put('/update-data', authMiddleware, checkPermission('formData', 'update'), (req, res) => {
  res.json({ message: 'Update allowed' });
});

router.delete('/delete-data', authMiddleware, checkPermission('formData', 'delete'), (req, res) => {
  res.json({ message: 'Delete allowed' });
});

module.exports = router;
