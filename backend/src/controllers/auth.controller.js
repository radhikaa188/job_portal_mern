import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d'
  });
};


// @route   POST /api/auth/register
export const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      phone,
      location,
      skills,
      company,
      resume
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password required' });
    }

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Normalize role
const userRole = role || 'jobseeker';

// --------------------
// Role-based validation
// --------------------

// Jobseeker rules
if (userRole === 'jobseeker') {
  if (company) {
    return res.status(400).json({
      message: 'Job seekers cannot have company field'
    });
  }
}

// Recruiter rules
if (userRole === 'recruiter') {
  if (!company || company.trim() === '') {
    return res.status(400).json({
      message: 'Company is required for recruiters'
    });
  }

  if (skills && skills.length > 0) {
    return res.status(400).json({
      message: 'Recruiters cannot have skills field'
    });
  }

  if (resume) {
    return res.status(400).json({
      message: 'Recruiters cannot have resume field'
    });
  }
}


    const user = await User.create({
      name,
      email,
      password,
      role: role || 'jobseeker',
      phone,
      location,
      skills,
      company,
      resume
    });

    res.status(201).json({
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
  console.error('REGISTER ERROR 👉', error);
  res.status(500).json({
    message: error.message
  });
}

};

// --------------------
// @route   POST /api/auth/login
// --------------------
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({
      token: generateToken(user._id),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed' });
  }
};

// --------------------
// @route   GET /api/auth/me
// --------------------
export const getMe = async (req, res) => {
  res.json(req.user);
};

// --------------------
// @route   PUT /api/auth/updateprofile
// --------------------
export const updateProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const fields = [
      'name',
      'phone',
      'location',
      'skills',
      'resume',
      'company'
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    await user.save();

    res.json({
      message: 'Profile updated',
      user
    });
  } catch (error) {
    res.status(500).json({ message: 'Profile update failed' });
  }
};

// --------------------
// @route   PUT /api/auth/changepassword
// --------------------
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');

    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ message: 'Wrong current password' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password updated' });
  } catch (error) {
    res.status(500).json({ message: 'Password change failed' });
  }
};
