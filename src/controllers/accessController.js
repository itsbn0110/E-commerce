import AccessService from "../services/accessService.js"

import { OK, CREATED } from "../core/successResponse.js"


class AccessController {

    handleRefreshToken = async (req, res, next) => {
        new SuccessResponse({
            message: 'get Token success',
            metadata: await AccessService.handleRefreshToken(req.body.refreshToken)
        }).send(res)
    }

    handleRefreshTokenV2 = async (req, res, next) => {
        new SuccessResponse({
            message: 'get Token success',
            metadata: await AccessService.handleRefreshTokenV2({
                refreshToken: req.refreshToken,
                keyStore: req.keyStore,
                user: req.user
            })
        }).send(res)
    }

    logout = async (req, res, next) => {
        new SuccessResponse({
            message: 'Logout success',
            metadata: await AccessService.logout(req.keyStore)
        }).send(res)
    }

    login = async (req, res, next) => {
        new SuccessResponse({
            metadata: await AccessService.login(req.body)
        }).send(res)
    }

    signUp = async (req, res, next) => {
        new CREATED({
            message: "Registered OK",
            metadata: await AccessService.signUp(req.body),
            options: {
                limit: 10
            }
        }).send(res)
    }
}

export default new AccessController()