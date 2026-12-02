import { CREATED, SuccessResponse } from "../core/successResponse.js"
import ProductFactory from "../services/productService.js"


class ProductController {

    createProduct = async (req, res, next) => {
        new CREATED({
            message: 'Created Product Successed',
            metadata: await ProductFactory.createProduct(req.body.product_type, {
                ...req.body,
                product_shop: req.user.userId
            })
        }).send(res)
    }

    updateProduct = async (req, res, next) => {
        new CREATED({
            message: 'Created Product Successed',
            metadata: await ProductFactory.updateProduct(req.body.product_type, {
                ...req.body,
                product_shop: req.user.userId
            }, req.params.productId)
        }).send(res)
    }

    /**
     * @desc Get all drafts for shop
     * @param {Number} limit
     * @param {Number} skip
     * @return {JSON} 
     */
    findAllDraftsForShop = async (req, res, next) => {
        new SuccessResponse({
            message: 'Get List Draft Products',
            metadata: await ProductFactory.findAllDraftsForShop({
                product_shop: req.user.userId
            })
        }).send(res)
    }


    /**
     * @desc Get all drafts for shop
     * @param {Number} limit
     * @param {Number} skip
     * @return {JSON} 
     */
    findAllPublishedForShop = async (req, res, next) => {
        new SuccessResponse({
            message: 'Get List Published Products',
            metadata: await ProductFactory.findAllPublishedForShop({
                product_shop: req.user.userId
            })
        }).send(res)
    }


    publishProductForShop = async (req, res, next) => {
        new SuccessResponse({
            message: 'published product succeed',
            metadata: await ProductFactory.publishProductForShop({
                product_id: req.params.id,
                product_shop: req.user.userId
            })
        }).send(res)
    }

    unPublishProductForShop = async (req, res, next) => {
        new SuccessResponse({
            message: 'unpublished product succeed',
            metadata: await ProductFactory.unPublishProductForShop({
                product_id: req.params.id,
                product_shop: req.user.userId
            })
        }).send(res)
    }

    searchProducts = async (req, res, next) => {
        new SuccessResponse({
            message: 'searchProducts succeed',
            metadata: await ProductFactory.searchProducts(req.params.keySearch)
        }).send(res)
    }




}

export default new ProductController()