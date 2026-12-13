
const User = require("../model/userSchema");
const bcrypt = require("bcryptjs");

const registerUser = async (data) => {
    const { name, email, password, age } = data;

    const user = new User({
        name,
        email,
        password,
        age,
        role: "USER"
    });

    await user.save();

    const userObject = user.toObject();
    delete userObject.password;

    return userObject;
};

const loginUser = async (email, password) => {

    
    const user = await User.findOne({ email }).select("+password");

    if (!user) {
        const error = new Error("User not found with this email");
        error.statusCode = 404;
        throw error;
    }

    
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
        const error = new Error("Incorrect password");
        error.statusCode = 401;
        throw error;
    }

    
    const userObject = user.toObject();
    delete userObject.password;

    return userObject;
};

module.exports = {
    registerUser,
    loginUser
};
