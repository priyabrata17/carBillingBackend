const UserModel = require("../model/userModel");
const generateToken = require("../helper/generateTokens");
const { cloudinary } = require("../config/cloudinaryConfig");
const bcrypt = require("bcryptjs");

class UserController {
  //register
  async register(req, res) {
    const file = req?.file;
    if (!req.user || req.user.role !== "Admin") {
      if (file) {
        cloudinary.uploader
          .destroy(file.filename)
          .catch((err) => console.error("Cloudinary image delete fails", err));
      }
      return res.status(403).json({
        status: false,
        message:
          "You are not permitted to create account here. Contact admin for a new account !!",
      });
    }
    const { username, email, password, confirmPassword } = req.body;
    if (!username || !email || !password || !confirmPassword) {
      if (file) {
        cloudinary.uploader
          .destroy(file.filename)
          .catch((err) => console.error("Cloudinary image delete fails", err));
      }
      return res.status(400).json({
        status: false,
        message: "all fields are required !!",
      });
    }

    if (confirmPassword !== password) {
      if (file) {
        cloudinary.uploader
          .destroy(file.filename)
          .catch((err) => console.error("Cloudinary image delete fails", err));
      }
      return res.status(400).json({
        status: false,
        message: "Password and Confirm password should be same !!",
      });
    }
    const existingUser = await UserModel.findOne({ email });
    if (existingUser) {
      if (file) {
        cloudinary.uploader
          .destroy(file.filename)
          .catch((err) => console.error("Cloudinary image delete fails", err));
      }
      return res.status(409).json({
        message: "Email is already exists !!",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new UserModel({
      username,
      email,
      password: hashedPassword,
    });

    newUser.image = {
      url: file.path,
      imageId: file.filename,
    };

    await newUser.save();

    return res.status(201).json({
      status: true,
      message: "User created successfully",
      data: {
        _id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        image: newUser.image.url,
      },
    });
  }

  //login
  async login(req, res) {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        message: "All fields are required !!",
      });
    }

    const existingUser = await UserModel.findOne({ email });
    if (!existingUser) {
      return res.status(404).json({
        message: "User does not exists !!",
      });
    }

    const isMatch = await bcrypt.compare(password, existingUser.password);
    if (!isMatch) {
      return res.status(400).json({
        status: false,
        message: "Incorrect password !!",
      });
    }

    const { accessToken } = generateToken(existingUser);

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      status: true,
      message: "User login successfully",
      data: {
        _id: existingUser._id,
        username: existingUser.username,
        email: existingUser.email,
        role: existingUser.role,
        image: existingUser.image.url,
      },
    });
  }

  //logout
  async logout(req, res) {
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
    });

    return res.status(200).json({
      status: true,
      message: "User logout successfully",
    });
  }

  //changePassword
  async changePassword(req, res) {
    const existingUser = await UserModel.findOne({ email: req.user.email });
    if (!existingUser) {
      return res.status(404).json({
        status: false,
        message: "User doesnot exists !!",
      });
    }

    const { oldPassword, newPassword, confirmPassword } = req.body;
    if (!oldPassword || !newPassword || !confirmPassword) {
      return res.status(404).json({
        status: false,
        message: "All fields are required !!",
      });
    }

    const isMatch = await bcrypt.compare(oldPassword, existingUser.password);
    if (!isMatch) {
      return res.status(400).json({
        status: false,
        message: "Password is not match with your old password !!",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        status: false,
        message: "New password and Confirm password should be same !!",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    existingUser.password = hashedPassword;

    await existingUser.save();
    return res.status(200).json({
      status: true,
      message: "Password updated successfully",
    });
  }

  //change Profile pic
  async updateProfilePic(req, res) {
    const existingUser = await UserModel.findOne({ email: req?.user?.email });
    const file = req?.file;

    if (!existingUser) {
      return res.status(404).json({
        status: false,
        message: "No user found !!",
      });
    }
    if (!file) {
      return res.status(400).json({
        status: false,
        message: "Image file is required !!",
      });
    }

    if (existingUser?.image?.imageId) {
      await cloudinary.uploader.destroy(existingUser.image.imageId);
    }
    existingUser.image = {
      url: file.path,
      imageId: file.filename,
    };
    await existingUser.save();
    return res.status(200).json({
      status: true,
      message: "Profile pic updated successfully",
      data: existingUser.image.url,
    });
  }

  //dashboard
  async dashboard(req, res) {
    const existingUser = await UserModel.findOne({ email: req?.user?.email });
    if (!existingUser) {
      return res.status(404).json({
        status: false,
        message: "No user found !!",
      });
    }

    return res.status(200).json({
      status: true,
      message: "Data fetch successfully",
      data: {
        _id: existingUser._id,
        username: existingUser.username,
        email: existingUser.email,
        role: existingUser.role,
        image: existingUser.image.url,
      },
    });
  }
}

module.exports = new UserController();
