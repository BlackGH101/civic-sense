const mongoose = require('mongoose')
mongoose.set('strictQuery', false)

const userSchema = new mongoose.Schema({
    username: String,
    name: String,
    passwordhash: String
})

userSchema.set('toJSON', {
    transform: (documentc, returnedObject) => {
        returnedObject.id = returnedObject._id.toString()
        delete returnedObject._id
        delete returnedObject.__v
        delete returnedObject.passwordhash
    }
})

module.exports = mongoose.model('User', userSchema)