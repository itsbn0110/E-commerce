import shopModel from '../models/shopModel.js'
import bcrypt from 'bcrypt'
import crypto from 'crypto'
import KeyTokenService from './keyTokenService.js'
import { createTokenPair } from '../auth/authUtils.js'
import { getInfoData } from '../utils/index.js'
import { BadRequestError, ForbiddenError } from '../core/errorResponse.js'
import { findByEmail } from './shopService.js'
import { AuthFailureError } from '../core/errorResponse.js'
import JWT from 'jsonwebtoken'
const RoleShop = {
    SHOP: 'SHOP',
    WRITER: "WRITER",
    EDITOR: "EDITOR",
    ADMIN: "ADMIN"
}
/*
    1 - check email in dbs
    2 - match password
    3 - create AT vs RT and Save
    4 - generate tokens
    5 - get data reutrn login
*/
class AccessService {

    /*
        check refresh token used
    */
    static handleRefreshToken = async (refreshToken) => {
        // check xem token nay duoc su dung chua
        const foundToken = await KeyTokenService.findByRefreshTokenUsed(refreshToken)
        if (foundToken) {
            //decode to show who are u?
            const { userId, email } = await JWT.verify(refreshToken, foundToken.privateKey)

            // xoa tat ca keystore cua user nay
            await KeyTokenService.deleteKeyById(userId)

            throw new ForbiddenError('Some thing wrong, pls relogin!')
        }

        const holderToken = await KeyTokenService.findByRefreshToken(refreshToken)
        if (!holderToken) throw new AuthFailureError('Shop not registered')
        const { userId, email } = await JWT.verify(refreshToken, foundToken.privateKey)

        const foundShop = await findByEmail({ email })
        if (!foundShop) throw new AuthFailureError('Shop not registerd')

        const tokens = await createTokenPair({ userId, email }, holderToken.publicKey, holderToken.privateKey)

        await holderToken.update({
            $set: {
                refreshToken: tokens.refreshToken
            },
            $addToSet: {
                refreshTokenUsed: refreshToken // da dc su dung de lay token moi
            }
        })

        return {
            user: { userId, email },
            tokens
        }
    }

    static handleRefreshTokenV2 = async ({ refreshToken, keyStore, user }) => {

        const { userId, email } = user

        if (!keyStore.refreshTokenUsed.includes(refreshToken)) {
            await KeyTokenService.deleteKeyById(userId)
            throw new ForbiddenError('Some thing wrong, pls relogin!')
        }

        if (keyStore.refreshToken !== refreshToken) {
            throw new AuthFailureError('Shop not registered')
        }

        const foundShop = await findByEmail({ email })
        if (!foundShop) throw new AuthFailureError('Shop not registerd 2')

        const tokens = await createTokenPair({ userId, email }, keyStore.publicKey, keyStore.privateKey)

        await keyStore.update({
            $set: {
                refreshToken: tokens.refreshToken
            },
            $addToSet: {
                refreshTokenUsed: refreshToken // da dc su dung de lay token moi
            }
        })

        return {
            user,
            tokens
        }
    }

    static logout = async (keyStore) => {
        return delKey = await KeyTokenService.removeKeyById(keyStore._id)
    }

    static login = async ({ email, password, refreshToken = null }) => {
        //1 - check email in dbs
        const foundShop = await findByEmail({ email })
        if (!foundShop) throw new BadRequestError('Shop not registerd')

        // 2 - match password
        const match = bcrypt.compare(password, foundShop.password)
        if (!match) throw new AuthFailureError('Authentication Error')

        // 3 - create AT vs RT and Save
        const publicKey = crypto.randomBytes(64).toString('hex')
        const privateKey = crypto.randomBytes(64).toString('hex')

        const tokens = await createTokenPair({
            userId: foundShop._id,
            email,
        }, publicKey, privateKey)

        await KeyTokenService.createKeyToken({
            userId: foundShop._id,
            refreshToken: tokens.refreshToken,
            privateKey, publicKey
        })

        return {
            shop: getInfoData({ fields: ['_id', 'name', 'email'], object: foundShop }),
            tokens
        }
    }

    static signUp = async ({
        name, email, password
    }) => {

        const holderShop = await shopModel.findOne({ email }).lean()
        if (holderShop) {
            throw new BadRequestError('Error: Shop already registered')
        }

        const passwordHash = await bcrypt.hash(password, 10)
        const newShop = await shopModel.create({
            name, email, password: passwordHash, roles: [RoleShop.SHOP]
        })

        if (newShop) {
            // const { publicKey, privateKey } = crypto.generateKeyPairSync('rsa', {
            //     publicKeyEncoding: {
            //         type: 'pkcs1',
            //         format: 'pem'
            //     },
            //     privateKeyEncoding: {
            //         type: 'pkcs1',
            //         format: 'pem'
            //     }
            // })
            const publicKey = crypto.randomBytes(64).toString('hex')
            const privateKey = crypto.randomBytes(64).toString('hex')

            console.log("publicKey", publicKey);
            console.log("publicKey", privateKey);

            const keyStore = await KeyTokenService.createKeyToken({
                userId: newShop._id,
                publicKey,
                privateKey
            })

            if (!keyStore) {
                return {
                    code: "xxx",
                    message: "publicKeyString error"
                }
            }



            const tokens = await createTokenPair({
                userId: newShop._id,
                email,
            }, publicKey, privateKey)
            console.log('created tokens', tokens)

            return {
                code: 201,
                metadata: {
                    shop: getInfoData({ fields: ['_id', 'name', 'email'], object: newShop }),
                    tokens
                }
            }
        }

    }
}


export default AccessService