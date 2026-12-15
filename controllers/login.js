const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const User = require('../models/userDB')
const loginRouter = require('express').Router()


loginRouter.post('/', async (request, response) => {
    const {username, password} = request.body

    const user = await User.findOne({username})

    const correctPassword = user === null
    ? false
    : await bcrypt.compare(password, user.passwordhash)

    if(!(user && correctPassword)){
        return response.status(404).json({
            error: 'Invalid username or password'
        })
    }

    const userForToken = ({
        user: user.username,
        id: user._id
    })

    const token = await jwt.sign(userForToken, process.env.SECRET)

    response.status(200).json({
        token,
       username: username,
        name: user.name
    })

})

module.exports = loginRouter