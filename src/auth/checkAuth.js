import ApiKeyService from "../services/apiKeyService.js"

const HEADER = {
    API_KEY: 'x-api-key',
    AUTHORIZATION: 'authorization'
}

const apiKey = async (req, res, next) => {
    try {
        const key = req.headers[HEADER.API_KEY]?.toString()
        if (!key) {
            return res.status(403).json({
                message: 'Forbidden Error'
            })
        }
        const objKey = await ApiKeyService.findById(key)
        console.log(objKey)

        if (!objKey) {
            return res.status(403).json({
                message: 'Forbidden Error'
            })
        }
        req.objKey = objKey
        console.log(req.objKey)
        next()
    } catch (error) {

    }
}

const checkPermission = (permission) => {
    return (req, res, next) => {
        if (!req.objKey.permissions) {
            return res.status(403).json({
                message: 'Forbidden Error'
            })
        }
        const validPermission = req.objKey.permissions.includes(permission)

        if (!validPermission) {
            return res.status(403).json({
                message: 'Forbidden Error'
            })
        }
        next()
    }
}


export {
    apiKey,
    checkPermission,
}