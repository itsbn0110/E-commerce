'use strict'
import JWT from 'jsonwebtoken'

const createTokenPair = async (payload, pulicKey, privateKey) => {
    try {
        // accessToken
        const accessToken = await JWT.sign(payload, privateKey, {
            algorithm : 'RS256',
            expiresIn: '2 days'

        })

        const refreshToken = await JWT.sign(payload, privateKey, {
            algorithm : 'RS256',
            expiresIn: '7 days'

        })
        
        JWT.verify(accessToken, publicKey, (err, decode) => {
            if (err) {
                console.log('verify error')
            }else {
                console.log('decode verfiy', decode)
            }
        })
        return { accessToken, refreshToken }
    } catch (error) {
        
    }
}

export {
    createTokenPair
}