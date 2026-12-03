import { BadRequestError } from "../core/errorResponse.js";
import { product, clothing, electronic, furniture } from "../models/productModel.js";
import InventoryRepository from "../models/repository/inventoryRepository.js";
import ProductRepository from "../models/repository/productRepository.js";
import { removeUndefindedObject, updateNestedObjectParser } from "../utils/index.js";


// class ProductFactory {
//     static async createProduct(type, payload) {
//         switch (type) {
//             case 'Electronics':
//                 return new Electronics(payload).createProduct()
//             case 'Clothing':
//                 return new Clothing(payload).createProduct()

//             default:
//                 throw new BadRequestError(`Invalid product types ${type}`);
//         }
//     }
// }




class ProductFactory {

    static productRegistry = {}

    static registerProductType = (type, classRef) => {
        ProductFactory.productRegistry[type] = classRef
    }

    static async createProduct(type, payload) {
        const productClass = ProductFactory.productRegistry[type]
        if (!productClass)
            throw new BadRequestError(`invalid type ${type}`)
        return await new productClass(payload).createProduct()
    }

    static async updateProduct(type, payload, productId) {
        const productClass = ProductFactory.productRegistry[type]
        if (!productClass)
            throw new BadRequestError(`invalid type ${type}`)
        return await new productClass(payload).updateProduct({ productId })
    }

    static async findAllDraftsForShop({ product_shop, limit = 50, skip = 0 }) {
        const query = { product_shop, isDraft: true }
        return await ProductRepository.findAllDraftsForShop({ query, limit, skip })
    }

    static async findAllPublishedForShop({ product_shop, limit = 50, skip = 0 }) {
        const query = { product_shop, isPublished: true }
        return await ProductRepository.findAllPublishedForShop({ query, limit, skip })
    }


    static async findAllProducts({ limit = 50, sort = 'ctime', page, filter = { isPublished: true } }) {
        return await ProductRepository.findAllProducts({ limit, sort, page, filter, select })
    }

    static async findProduct({ product_id }) {
        return await ProductRepository.findProduct({ product_id, unSelect: ['__v'] })
    }



    static async publishProductForShop({ product_shop, product_id }) {
        return await ProductRepository.publishProductForShop({ product_shop, product_id })
    }

    static async unPublishProductForShop({ product_shop, product_id }) {
        return await ProductRepository.unPublishProductForShop({ product_shop, product_id })
    }

    static async searchProducts({ keySearch }) {
        return await ProductRepository.searchProducts({ keySearch })
    }

}


class Product {
    constructor({
        product_name, product_thumb, product_description, product_price, product_quantity, product_type, product_shop, product_attributes,
    }) {
        this.product_name = product_name,
            this.product_thumb = product_thumb,
            this.product_description = product_description,
            this.product_price = product_price,
            this.product_quantity = product_quantity,
            this.product_type = product_type,
            this.product_shop = product_shop,
            this.product_attributes = product_attributes
    }

    async createProduct(product_id) {
        const newProduct = await product.create({ ...this, _id: product_id })
        if (newProduct) {
            await InventoryRepository.insertInventory({
                productId: newProduct._id,
                shopId: this.product_shop,
                stock: this.product_quantity
            })
        }

        return newProduct
    }

    async updateProduct(productId, payload) {
        return await ProductRepository.updateProductById({ productId, payload, model: product })
    }
}

class Clothing extends Product {
    async createProduct() {
        const newClothing = await clothing.create({
            ...this.product_attributes,
            product_shop: this.product_shop
        })
        if (!newClothing) throw new BadRequestError('create new Clothing error')
        const newProduct = await super.createProduct(newClothing._id)
        if (!newProduct) throw new BadRequestError('create new Product error')
        return newProduct
    }

    async updateProduct({ productId }) {
        const objectParams = removeUndefindedObject(this)

        if (objectParams.product_attributes) {
            await ProductRepository.updateProductById({ productId, payload: updateNestedObjectParser(objectParams.product_attributes), model: clothing })
        }

        const updateProduct = await super.updateProduct(productId, updateNestedObjectParser(objectParams))
        return updateProduct
    }
}


class Electronics extends Product {
    async createProduct() {
        const newElectronics = await electronic.create({
            ...this.product_attributes,
            product_shop: this.product_shop
        })
        if (!newElectronics) throw new BadRequestError('create new Electronics error')
        const newProduct = await super.createProduct(newElectronics._id)
        if (!newProduct) throw new BadRequestError('create new Product error')
        return newProduct
    }
}

class Furnitures extends Product {
    async createProduct() {
        const newFurnitures = await furniture.create({
            ...this.product_attributes,
            product_shop: this.product_shop
        })
        if (!newFurnitures) throw new BadRequestError('create new Furnitures error')
        const newProduct = await super.createProduct(newFurnitures._id)
        if (!newProduct) throw new BadRequestError('create new Product error')
        return newProduct
    }
}


ProductFactory.registerProductType('Electronics', Electronics)
ProductFactory.registerProductType('Clothing', Clothing)
ProductFactory.registerProductType('Furniture', Furnitures)


export default ProductFactory