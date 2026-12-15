const reportsRouter = require('express').Router()
const mongoose = require('mongoose')
const Report = require('../models/reportDB')
const middleware = require('../utils/middleware')

const findReport = async (id) => {
    if (mongoose.isValidObjectId(id)) {
        const reportById = await Report.findById(id)
        if (reportById) {
            return reportById
        }
    }

    return Report.findOne({ referenceNumber: id })
}

reportsRouter.get('/', async (request, response) => {
    const filter = {}

    if (typeof request.query.category === 'string') {
        filter.category = request.query.category
    }
    if (typeof request.query.location === 'string') {
        filter.location = request.query.location
    }
    if (typeof request.query.status === 'string') {
        filter.status = request.query.status
    }

    const allReports = await Report.find(filter)
    response.json(allReports)
})

reportsRouter.get('/:id', async (request, response) => {
    const report = await findReport(request.params.id)
    if (!report) {
        return response.status(404).json({
            error: 'Report not found'
        })
    }

    response.json(report)
})

reportsRouter.post('/', async (request, response) => {
    const { title, description, category, location, district, coordinates, images } = request.body

    const report = new Report({
        title,
        description,
        category,
        location,
        district,
        coordinates,
        images
    })

    const savedReport = await report.save()
    response.status(201).json(savedReport)
})


reportsRouter.delete('/:id', middleware.userExtractor, async (request, response) => {
    const report = await findReport(request.params.id)
    if (!report) {
       return response.status(404).json({
            error: 'Report not found'
        })
    }

    await Report.findByIdAndDelete(report._id)
    response.status(204).end()
})


reportsRouter.put('/:id', middleware.userExtractor, async (request, response) => {
    const { title, description, category, location, district, coordinates, images, status } = request.body

      const reportToUpdate = await findReport(request.params.id)
      if (!reportToUpdate) {
        return response.status(400).json({
            error: 'Resource does not exist'
        })
      }

        if (title !== undefined) {
            reportToUpdate.title = title
        }
        if (description !== undefined) {
            reportToUpdate.description = description
        }
        if (category !== undefined) {
            reportToUpdate.category = category
        }
        if (location !== undefined) {
            reportToUpdate.location = location
        }
        if (district !== undefined) {
            reportToUpdate.district = district
        }
        if (coordinates !== undefined) {
            reportToUpdate.coordinates = coordinates
        }
        if (images !== undefined) {
            reportToUpdate.images = images
        }
        if (status !== undefined) {
            reportToUpdate.status = status
        }

        const updatedReport = await reportToUpdate.save()
        response.json(updatedReport)
      
})

module.exports = reportsRouter
