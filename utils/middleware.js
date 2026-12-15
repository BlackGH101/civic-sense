const logger = require('./logger')
const jwt = require('jsonwebtoken')
const User = require('../models/userDB')


const getTokenFrom = request => {
  const authorization = request.get('authorization')
  if (authorization && authorization.startsWith('Bearer ')) {
    return authorization.replace('Bearer ', '')
  }
  return null
}



const tokenExtrator = (request, response, next) => {
    request.token = getTokenFrom(request)
    next()
}

const userExtractor = async (request, response, next) => {
  if (!request.token) {
    return response.status(401).json({ error: 'token missing' })
  }

  try {
    const decodedToken = jwt.verify(request.token, process.env.SECRET)

    if (!decodedToken.id) {
      return response.status(401).json({ error: 'invalid token' })
    }

    const user = await User.findById(decodedToken.id)

    if (!user) {
      return response.status(401).json({ error: 'user not found' })
    }

    request.user = user

    next()
  } catch (error) {
    next(error)
  }
}

const requestLogger = (request, response, next) => {
    const body = { ...request.body }
    if (body.password) {
        body.password = undefined
    }

    logger.info('Method:', request.method)
    logger.info('Path:', request.path)
    logger.info('Body:', body)
    logger.info('----')
    next()
}

const unknownEndpoint = (request, response) => {
    response.status(404).json({
        error: 'Unknown Endpoint'
    })
}

const errorHandler = (error, request, response, next) => {
     logger.error(error.message)

    if (error.name === 'CastError'){
        return response.status(400).json({
            error: error.message
        })
    }

    if (error.name === 'ValidationError'){
        return response.status(400).json({
            error: 'Validation Error'
        })
    }

    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError'){
        return response.status(401).json({
            error: 'invalid token'
        })
    }

    next(error)
}

module.exports = {
    requestLogger,
    unknownEndpoint,
    errorHandler,
    tokenExtrator,
    userExtractor
}