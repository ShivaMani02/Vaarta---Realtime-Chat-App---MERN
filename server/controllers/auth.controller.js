const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password, mobileNumber } = req.body;

    const userExists = await User.findOne({
        $or: [{ email }, { mobileNumber }]
    });

    if (userExists) {
        res.status(400);
        throw new Error('User with this email or mobile number already exists');
    }

    // Generate a random avatar
    const avatar = `https://api.dicebear.com/7.x/adventurer/svg?seed=${name}`;

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = Date.now() + 10 * 60 * 1000; // 10 minutes

    const user = await User.create({
        name,
        email,
        mobileNumber,
        password,
        avatar,
        otp,
        otpExpires,
        isEmailVerified: false,
    });

    if (user) {
        // Send OTP via Email
        try {
            await sendEmail({
                email: user.email,
                subject: 'Vaarta - Verify your Email',
                message: `Your OTP for Vaarta registration is: ${otp}. It expires in 10 minutes.`,
            });

            res.status(201).json({
                message: 'Registration successful. Please verify the OTP sent to your email.',
                userId: user._id,
                email: user.email
            });
        } catch (error) {
            console.error(error);
            res.status(500);
            throw new Error('User registered, but could not send email OTP');
        }
    } else {
        res.status(400);
        throw new Error('Invalid user data');
    }
});

// @desc    Verify OTP for account activation
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOtp = asyncHandler(async (req, res) => {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
        res.status(400);
        throw new Error('User not found');
    }

    if (user.isEmailVerified) {
        res.status(400);
        throw new Error('Email already verified');
    }

    if (user.otp !== otp || user.otpExpires < Date.now()) {
        res.status(400);
        throw new Error('Invalid or expired OTP');
    }

    // Set verified
    user.isEmailVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    const token = generateToken(res, user._id);
    res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        mobileNumber: user.mobileNumber,
        avatar: user.avatar,
        token
    });
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
    const { identifier, password } = req.body; // identifier can be email or mobile

    const user = await User.findOne({
        $or: [{ email: identifier }, { mobileNumber: identifier }]
    });

    if (!user) {
        res.status(401);
        throw new Error('Invalid credentials');
    }

    if (!user.isEmailVerified) {
        res.status(401);
        throw new Error('Please verify your email via OTP first');
    }

    if (user && (await user.matchPassword(password))) {
        const token = generateToken(res, user._id);
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            mobileNumber: user.mobileNumber,
            avatar: user.avatar,
            token
        });
    } else {
        res.status(401);
        throw new Error('Invalid email/mobile or password');
    }
});

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Public
const logoutUser = asyncHandler(async (req, res) => {
    res.cookie('jwt', '', {
        httpOnly: true,
        expires: new Date(0),
    });
    res.status(200).json({ message: 'User logged out' });
});

module.exports = {
    registerUser,
    verifyOtp,
    loginUser,
    logoutUser,
};
