const mongoose = require('mongoose')
const crypto = require('crypto')
mongoose.set('strictQuery', false)

const CATEGORIES = [
    'Roads and Transportation',
    'Sanitation and Waste Management',
    'Water and Utilities',
    'Public Infrastructure',
    'Drainage and Flooding',
    'Electricity and Streetlights',
    'Public Safety',
    'Other'
]

const STATUSES = [
    'Submitted',
    'Under Review',
    'Acknowledged',
    'In Progress',
    'Resolved',
    'Rejected'
]

const generateReferenceNumber = () => {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '')
    const suffix = crypto.randomBytes(3).toString('hex').toUpperCase()
    return `CS-${date}-${suffix}`
}

const reportSchema = mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    category: {
        type: String,
        required: true,
        enum: CATEGORIES
    },
    location: {
        type: String,
        required: true
    },
    district: String,
    coordinates: {
        lat: Number,
        lng: Number
    },
    images: [String],
    status: {
        type: String,
        enum: STATUSES,
        default: 'Submitted'
    },
    referenceNumber: {
        type: String,
        unique: true
    }
}, { timestamps: true })

reportSchema.pre('save', async function () {
    if (this.referenceNumber) {
        return
    }

    let referenceNumber
    let exists = true

    while (exists) {
        referenceNumber = generateReferenceNumber()
        exists = await this.constructor.exists({ referenceNumber })
    }

    this.referenceNumber = referenceNumber
})

reportSchema.set('toJSON', {
    transform: (document, returnedObject) => {
        returnedObject.id = returnedObject._id.toString()
        delete returnedObject._id
        delete returnedObject.__v
    }
})

module.exports = mongoose.model('Report', reportSchema)
