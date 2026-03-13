const express = require("express");
const router = express.Router();
const { check } = require("express-validator");

const {
	getUserById,
	getUser,
	updateUser,
	updateUserPassword,
	userPurchaseList,
	updateUserEmail,
} = require("../controllers/user");
const {
	isSignedIn,
	isAuthenticated,
	isAdmin,
	authorizeChange,
} = require("../controllers/auth");

router.param("userId", getUserById);

router.get("/user/:userId", isSignedIn, isAuthenticated, getUser);

router.put(
	"/user/:userId",
	[
		check("name")
			.isLength({ min: 2 })
			.withMessage("First Name must be atleast 2 characters long"),
	],
	isSignedIn,
	isAuthenticated,
	authorizeChange,
	updateUser
);

router.put(
	"/user/password-reset/:userId",
	[
		check("password")
			.isLength({ min: 6 })
			.withMessage("First Name must be atleast 2 characters long"),
	],
	isSignedIn,
	isAuthenticated,
	authorizeChange,
	updateUserPassword
);
router.put(
	"/user/email-reset/:userId",
	[
		check("email")
			.isLength({ min: 10 }),
	],
	isSignedIn,
	isAuthenticated,
	updateUserEmail
);

router.get(
	"/orders/user/:userId",
	isSignedIn,
	isAuthenticated,
	userPurchaseList
);

module.exports = router;
