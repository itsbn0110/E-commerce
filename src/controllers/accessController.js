import AccessService from "../services/accessService"


class AccessController {
    signUp = async (req, res, next) => {
        try {
            console.log('signUp', req.body)
            const data = await AccessService.signUp(req.body)
            return res.status(201).json(data)
        } catch (error) {
            next(error)
        }
    }
}

export default new AccessController()