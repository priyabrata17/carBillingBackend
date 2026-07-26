const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    unique: true,
    required: true,
  },
  password: {
    type: String,
    required: true,
  },
  image: {
    url: {
      type: String,
      required: true,
      default:
        "https://res.cloudinary.com/dyx9hl2pb/image/upload/v1781114343/Blank-User-Alt_aocjyn.jpg",
    },
    imageId: {
      type: String,
      required: true,
      default: "n/a"
    },
  },
  role: {
    type: String,
    enum: ["Admin", "Employee"],
    default: "Employee",
  },
});

module.exports = mongoose.model("User", userSchema);
