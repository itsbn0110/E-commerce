import JWT from 'jsonwebtoken'
import { asyncHandler } from '../helpers/asyncHandler.js'
import { AuthFailureError, NotFoundError } from '../core/errorResponse.js'
import KeyTokenService from '../services/keyTokenService.js'
const HEADER = {
    API_KEY: 'x-api-key',
    CLIENT_ID: 'x-client-id',
    AUTHORIZATION: 'authorization',
    REFRESH_TOKEN: 'x-rtoken-id'
}

const createTokenPair = async (payload, publicKey, privateKey) => {
    try {
        // accessToken
        const accessToken = await JWT.sign(payload, publicKey, {
            expiresIn: '2 days'
        })

        const refreshToken = await JWT.sign(payload, privateKey, {
            expiresIn: '7 days'
        })

        JWT.verify(accessToken, publicKey, (err, decode) => {
            if (err) {
                console.log('verify error')
            } else {
                console.log('decode verfiy', decode)
            }
        })
        return { accessToken, refreshToken }
    } catch (error) {

    }
}

const authentication = asyncHandler(async (req, res, next) => {
    /*
        1- check user id missing
        2 - get accessToken
        3 - verifyToken
        4 - check user in dbs
        5 - check keystore with userId
        6 - OK all => return next()
    */

    //1
    const userId = req.headers[HEADER.CLIENT_ID]
    if (!userId) throw new AuthFailureError('Invalid request')

    //2
    const keyStore = await KeyTokenService.findByUserId(userId)
    if (!keyStore) throw new NotFoundError('Not found keystore')

    //3
    const accessToken = req.headers[Header.AUTHORIZATION]
    if (!accessToken) throw new AuthFailureError('Invalid Request')

    //4
    try {
        const decodeUser = JWT.verify(accessToken, keyStore.publicKey)
        if (userId !== decodeUser.userId) throw new AuthFailureError('Invalid user')
        req.keyStore = keyStore
        return next()
    } catch (error) {
        throw error
    }

})


const authenticationV2 = asyncHandler(async (req, res, next) => {
    /*
        1- check user id missing
        2 - get accessToken
        3 - verifyToken
        4 - check user in dbs
        5 - check keystore with userId
        6 - OK all => return next()
    */

    //1
    const userId = req.headers[HEADER.CLIENT_ID]
    if (!userId) throw new AuthFailureError('Invalid request')

    //2
    const keyStore = await KeyTokenService.findByUserId(userId)
    if (!keyStore) throw new NotFoundError('Not found keystore')

    //3
    if (req.headers[HEADER.REFRESH_TOKEN]) {
        try {
            const refreshToken = req.headers[HEADER.REFRESH_TOKEN]
            decodeUser = JWT.verify(refreshToken, keyStore.privateKey)
            req.keyStore = keyStore
            req.refreshToken = refreshToken
            return next()
        } catch (error) {
            throw error
        }
    }

    //4
    const accessToken = req.headers[Header.AUTHORIZATION]
    if (!accessToken) throw new AuthFailureError('Invalid Request')

    try {
        const decodeUser = JWT.verify(accessToken, keyStore.publicKey)
        if (userId !== decodeUser.userId) throw new AuthFailureError('Invalid user')
        req.keyStore = keyStore
        return next()
    } catch (error) {
        throw error
    }

})



export {
    createTokenPair,
    authentication,
    authenticationV2
}