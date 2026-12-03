import inventoriesModel from "../inventoriesModel"


class InventoryRepository {
    static insertInventory = async ({
        productId, shopId, location = 'Unknown', stock
    }) => {
        await inventoriesModel.create({
            inven_productId: productId,
            inven_shopId: shopId,
            inven_stock: stock,
            inven_location: location,
        })
    }
}

export default InventoryRepository