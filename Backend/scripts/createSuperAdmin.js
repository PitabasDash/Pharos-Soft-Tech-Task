const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User.model');

async function createSuperAdmin() {
  await mongoose.connect('mongodb://localhost:27017/variantsDB');

  const email = 'superadmin@example.com';
  const password = 'superpass123';

  const existing = await User.findOne({ email });
  if (existing) {
    console.log('Superadmin already exists');
    process.exit(0);
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  // 🛡️ Full permissions for superadmin
  const fullPermissions = {
    system: { canCreate: true },
    menuList: { read: true, add: true, update: true, delete: true },
    taxList: { read: true, add: true, update: true, delete: true },
    addonList: { read: true, add: true, update: true, delete: true },
    categoryForm: { read: true, add: true, update: true, delete: true },
    formData: { read: true, add: true, update: true, delete: true }
  };

  const permissionsMap = new Map(
    Object.entries(fullPermissions).map(([module, perms]) => [
      module,
      new Map(Object.entries(perms))
    ])
  );

  const superadmin = new User({
    name: 'Super Admin',
    email,
    password: hashedPassword,
    role: 'superadmin',
    permissions: permissionsMap
  });

  await superadmin.save();
  console.log('✅ Superadmin created successfully');
  process.exit(0);
}

createSuperAdmin().catch(err => {
  console.error('❌ Error creating superadmin:', err);
  process.exit(1);
});
