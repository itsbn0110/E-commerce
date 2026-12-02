import { model, Schema, } from 'mongoose'
import slugify from 'slugify'
const DOCUMENT_NAME = 'Product'
const COLLECTION_NAME = 'Products'

const productSchema = new Schema({
    product_name: {
        type: String,
        required: true,
    },
    product_thumb: {
        type: String,
        required: true
    },
    product_description: {
        type: String,
    },
    product_slug: {
        type: String,
    },
    product_price: {
        type: Number,
        required: true
    },
    product_quantity: {
        type: Number,
        required: true
    },
    product_type: {
        type: String,
        required: true,
        enum: ['Electronics', 'Clothing', 'Furniture']
    },
    product_shop: {
        type: Schema.Types.ObjectId,
        ref: 'Shop'
    },
    product_attributes: {
        type: Schema.Types.Mixed,
        required: true
    },
    product_variations: {
        type: Array,
        default: []
    },
    ratings_average: {
        type: Number,
        min: [1, 'Rating must be greater than 1'],
        max: [5, 'Rating must be less than 5'],
        set: (val) => Math.round(val * 10) / 10,
        default: 4.5
    },
    isDraft: {
        type: Boolean,
        default: true,
        index: true,
        select: false
    },
    isPublished: {
        type: Boolean,
        default: false,
        index: true,
        select: false
    }
}, {
    timestamps: true,
    collection: COLLECTION_NAME
})
// change data before .save() or .create()
productSchema.pre('save', (next) => {
    this.product_slug = slugify(this.product_name, { lower: true })
    next()
})

productSchema.index({ product_name: 'text', product_description: 'text' })


const clothingSchema = new Schema({
    brand: {
        type: String,
        required: true
    },
    size: {
        type: String,
    },
    material: {
        type: String,
    },
    product_shop: { type: Schema.Types.ObjectId, ref: 'Shop' }
}, {
    timestamps: true,
    collection: 'clothes'
})

const electronicsSchema = new Schema({
    manufacturer: {
        type: String,
        required: true
    },
    model: {
        type: String,
    },
    color: {
        type: String,
    },
    product_shop: { type: Schema.Types.ObjectId, ref: 'Shop' }

}, {
    timestamps: true,
    collection: 'electronics'
})

const furnituresSchema = new Schema({
    manufacturer: {
        type: String,
        required: true
    },
    model: {
        type: String,
    },
    color: {
        type: String,
    },
    product_shop: { type: Schema.Types.ObjectId, ref: 'Shop' }

}, {
    timestamps: true,
    collection: 'furnitures'
})



const product = model(DOCUMENT_NAME, productSchema)
const electronic = model('Electronics', electronicsSchema)
const clothing = model('Clothing', clothingSchema)
const furniture = model('Furnitures', furnituresSchema)


export {
    product,
    electronic,
    clothing,
    furniture
}