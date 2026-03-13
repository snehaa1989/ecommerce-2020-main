const User = require("../models/user");
const { validationResult } = require("express-validator");
const jwt = require("jsonwebtoken");
const expressJwt = require("express-jwt");

exports.signup = (req, res) => {
	const errors = validationResult(req);

	if (!errors.isEmpty()) {
		return res.status(422).json({
			error: `${errors.array()[0].msg}.\n Parameter: ${
				errors.array()[0].param
			}`,
		});
	}

	const user = new User(req.body);
	user.save((err, user) => {
		if (err) {
			return res.status(400).json({
				err: "User Signup failed",
			});
		}
		res.json({
			id: user._id,
			name: user.name,
			email: user.email,
		});
	});
};

exports.signout = (req, res) => {
	res.clearCookie();
	res.json({
		message: "User Signed out successfully!",
	});
};

exports.signin = (req, res) => {
	const { email, password } = req.body;

	const errors = validationResult(req);

	if (!errors.isEmpty()) {
		return res.status(422).json({
			error: `${errors.array()[0].msg}.\n Parameter: ${
				errors.array()[0].param
			}`,
		});
	}

	User.findOne({ email }, (err, user) => {
		if (err) {
			return err;
		}
		if (!user) {
			return res.status(400).json({
				error: "User Email does not exists",
			});
		}
		if (!user.authenticate(password)) {
			return res.status(401).json({
				error: "Email and password do not match",
			});
		}

		const token = jwt.sign({ _id: user._id }, process.env.SECRET);
		res.cookie("token", token, { expire: new Date() + 9999 });

		const { _id, name, lastname, email, role } = user;
		return res.json({ token, user: { _id, name, lastname, email, role } });
	});
};

exports.isSignedIn = expressJwt({
	secret: process.env.SECRET,
	userProperty: "auth",
	algorithms: ['HS256']
});

exports.isAuthenticated = (req, res, next) => {
	const checker = req.profile && req.auth && req.profile._id == req.auth._id;
	if (!checker) {
		return res.status(403).json({
			error: "Access denied: Authentication failed",
		});
	}
	next();
};

exports.isAdmin = (req, res, next) => {
	if (req.profile.role === 0) {
		return res.status(403).json({
			error: "Access denied: You do not have Admin privileges!",
		});
	}
	next();
};

exports.authorizeChange = (req, res, next) => {
	const { password } = req.body;
	const { email } = req.profile;

	const errors = validationResult(req);

	if (!errors.isEmpty()) {
		return res.status(422).json({
			error: `${errors.array()[0].msg}.\n Parameter: ${
				errors.array()[0].param
			}`,
		});
	}

	User.findOne({ email }, (err, user) => {
		if (err) {
			return res.status(500).json({
				error: err,
				message: "Internal Server Error Occured",
			});
		}
		if (!user) {
			return res.status(400).json({
				error: "User Email does not exists",
			});
		}
		if (user.authenticate(password)) {
			return next();
		} else {
			return res.status(403).json({
				error: "Access denied: Wrong Password",
			});
		}
	});
};
