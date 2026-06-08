const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models/User');

// Register a new user
exports.signup = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ 
        status: false, 
        message: 'User with this email already exists'
      });
    }

    // Hash the password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      greencoins: 0,
      walletBalance: 0,
      role: role || 'user' // Set role from request or default to 'user'
    });

    await newUser.save();

    // Generate JWT token
    const token = jwt.sign(
      { id: newUser._id, email: newUser.email, role: newUser.role },
      process.env.JWT_SECRET || 'your_jwt_secret_key',
      { expiresIn: '7d' }
    );

    // Return user data (excluding password)
    const userData = {
      _id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      greencoins: newUser.greencoins,
      walletBalance: newUser.walletBalance,
      role: newUser.role
    };

    return res.status(201).json({
      status: true,
      message: 'User registered successfully',
      token,
      data: userData
    });
  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({
      status: false,
      message: 'Server error during registration'
    });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ 
        status: false, 
        message: 'Invalid email or password' 
      });
    }

    // Validate password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ 
        status: false, 
        message: 'Invalid email or password' 
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your_jwt_secret_key',
      { expiresIn: '7d' }
    );

    // Return user data (excluding password)
    const userData = {
      _id: user._id,
      name: user.name,
      email: user.email,
      greencoins: user.greencoins,
      walletBalance: user.walletBalance,
      role: user.role
    };

    return res.status(200).json({
      status: true,
      message: 'Login successful',
      token,
      data: userData
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      status: false,
      message: 'Server error during login'
    });
  }
};

// Get user details by email
exports.getUserByEmail = async (req, res) => {
  try {
    const { email } = req.params;
    
    // Find user by email
    const user = await User.findOne({ email }).select('-password');
    
    if (!user) {
      return res.status(404).json({
        status: false,
        message: 'User not found'
      });
    }

    return res.status(200).json({
      status: true,
      data: user
    });
  } catch (error) {
    console.error('Get user error:', error);
    return res.status(500).json({
      status: false,
      message: 'Server error while fetching user details'
    });
  }
};

// Get current user (from token)
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        status: false,
        message: 'User not found'
      });
    }

    return res.status(200).json({
      status: true,
      data: user
    });
  } catch (error) {
    console.error('Get current user error:', error);
    return res.status(500).json({
      status: false,
      message: 'Server error while fetching user details'
    });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const {
      // Personal Info
      firstName,
      lastName,
      email,
      password,
      phone,
      bio,
      location,
      
      // Address Info
      country,
      city,
      postalCode,
      taxId,
      
      // Social Links
      facebook,
      twitter,
      linkedin,
      instagram
    } = req.body;

    const userId = req.user.id;

    // Find user by ID
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({
        status: false,
        message: 'User not found'
      });
    }

    // Update personal information
    if (firstName || lastName) {
      user.name = `${firstName || ''} ${lastName || ''}`.trim();
    }
    
    if (email) {
      // Check if new email is already taken
      const existingUser = await User.findOne({ email });
      if (existingUser && existingUser._id.toString() !== userId) {
        return res.status(400).json({
          status: false,
          message: 'Email already in use'
        });
      }
      user.email = email;
    }

    if (password) {
      // Hash the new password
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }

    // Update other personal info
    if (phone) user.phone = phone;
    if (bio) user.bio = bio;
    if (location) user.location = location;

    // Update address information
    if (country) user.country = country;
    if (city) user.city = city;
    if (postalCode) user.postalCode = postalCode;
    if (taxId) user.taxId = taxId;

    // Update social links
    if (facebook) user.facebook = facebook;
    if (twitter) user.twitter = twitter;
    if (linkedin) user.linkedin = linkedin;
    if (instagram) user.instagram = instagram;

    await user.save();

    // Generate new token with updated user data
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your_jwt_secret_key',
      { expiresIn: '7d' }
    );

    // Return updated user data (excluding password)
    const userData = {
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      bio: user.bio,
      location: user.location,
      country: user.country,
      city: user.city,
      postalCode: user.postalCode,
      taxId: user.taxId,
      facebook: user.facebook,
      twitter: user.twitter,
      linkedin: user.linkedin,
      instagram: user.instagram,
      greencoins: user.greencoins,
      walletBalance: user.walletBalance,
      role: user.role
    };

    return res.status(200).json({
      status: true,
      message: 'Profile updated successfully',
      token,
      data: userData
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({
      status: false,
      message: 'Server error while updating profile'
    });
  }
}; 