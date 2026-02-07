const express = require("express")
const userModel = require("../models/user.model")
const jwt = require("jsonwebtoken")
const authRouter = express.Router()
const crypto = require("crypto")


authRouter.post("/register", async (req, res) => {
    const { email, name, password } = req.body
    const userAlreadyExists = await userModel.findOne({ email })

    if (userAlreadyExists) {
        return res.status(400).json({
            message: "User already exists with this Email id"
        })
    }
    const hash = crypto.createHash("md5").update(password).digest("hex")

    const user = await userModel.create({
        email, name, password: hash
    })

    const token = await jwt.sign({
        id: user._id,
    }, process.env.JWT_SECRET)

    res.cookie("jwt_token", token)
    res.status(200).json({
        message: "User created successfully",
        user
    })
})

authRouter.post("/login", async (req, res) => {
    
    const { email, password } = req.body

    const user = await userModel.findOne({ email })

    if (!user) {
        return res.status(400).json({
            message: "Invalid Email"
        })
    }

    const isPasswordMatched = user.password === crypto.createHash("md5").update(password).digest("hex")

    if (!isPasswordMatched) {
        return res.status(400).json({
            message: "Invalid Password"
        })
    }

    const token = await jwt.sign({
        id: user._id
    }, process.env.JWT_SECRET)
    res.cookie("jwt_token", token)
    res.status(200).json({
        message: "user Found",
        user
    })

})

module.exports = authRouter