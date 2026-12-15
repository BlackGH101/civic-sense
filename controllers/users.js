const bcrypt = require('bcrypt')
const User = require('../models/userDB')
const userRouter = require('express').Router()

userRouter.post('/', async (request, response) => {
    const {username, name, password} = request.body

    const saltRounds = 10
    const passwordhash = await bcrypt.hash(password, saltRounds)

    const user = new User({
        username,
        name,
        passwordhash
    })

    const savedUser = await user.save()
    response.status(201).json(savedUser)
})

userRouter.get('/', async (request, response) => {
    const allUsers = await User.find({})

    if(!allUsers){
        return response.status(404).end()
    }

    response.status(201).json(allUsers)
})

userRouter.get('/:id', async (request, response) => {
    const user = await User.findById(request.params.id)
    if(!user){
        return response.status(404).json({
            error: 'User could not be found'
        })
    }

    response.status(201).json(user)
})

userRouter.delete('/:id', async (request, response) => {

    
    const userToDelete = await User.findByIdAndDelete(request.params.id)
    if(!userToDelete){
        return response.status(404).json({
            error: 'User could not be found in database'
        })
    }

    response.status(201).end()
})

module.exports = userRouter