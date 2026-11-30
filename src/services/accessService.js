'use strict' 
import {shopModel} from '../models/shopModel.js'
import crypto from 'crypto'
import KeyTokenService from './keyTokenService.js'
import { createTokenPair } from '../auth/authUtils.js'
const RoleShop = {
    SHOP: 'SHOP',
    WRITER: "WRITER",
    EDITOR: "EDITOR",
    ADMIN: "ADMIN"
}

class AccessService {
    static signUp = async ({
        name, email, password
    }) => {
       try {
            const holderShop = await shopModel.findOne({email}).lean()
            if (holderShop) {
                return {
                    code: "xxx",
                    messsage: "Shop already registered"
                }
            }

            const passwordHash = await bcrypt.hash(password, 10)
            const newShop = await shopModel.create({
                name, email, passwordHash, roles: [RoleShop.SHOP]
            })

            if (newShop) {
                const {publicKey, privateKey} = crypto.generateKeyPairSync('rsa', {
                    modulusLength: 4096
                })

                const publicKeyString = await KeyTokenService.createKeyToken({
                    userId: newShop._id,
                    publicKey
                })

                if (!publicKeyString) {
                    return {
                        code : "xxx",
                        message: "publicKeyString error"
                    }
                }

                const publicKeyObject = crypto.createPublicKey(publicKeyString)

                const tokens = await createTokenPair({
                    userId: newShop._id,
                    email,
                }, publicKeyObject , privateKey)
                console.log ('created tokens', tokens)
            
                return {
                    code: 201,
                    metadata: {
                        shop: newShop,
                        tokens
                    }
                }
            }
            
       } catch (error) {
            return {
                code: "xxx",
                messsage: error.message
            }
       }
    }
}   

export default AccessService