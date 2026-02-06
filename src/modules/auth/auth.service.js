import { ProviderEnum } from "../../common/enums/index.js";
import { ConflictException, NotFoundException, compareHash, decrypt, encrypt, generateHash, generateOtp } from "../../common/utils/index.js";
import { UserModel, findOne, createOne } from "../../DB/index.js";
import { sendOTP } from '../../middlewares/index.js'

export const signup = async (inputs) => {
    const { username, email, password, phone} = inputs;
    const checkUserExist = await findOne({
        model: UserModel,
        filter: { email },
        select: 'email',
        option: {
            // populate: [{ path: 'lol' }]
        }
    });
    if (checkUserExist) {
        return ConflictException({ message: 'Email Exist' })
    }
    const otp = generateOtp();
    const user = await createOne({
        model: UserModel,
        data: [{
            username,
            email,
            password: await generateHash({ plainText: password }),
            phone: await encrypt(phone),
            otp:await generateHash({plainText:otp}),
            otpExpire: new Date(Date.now() + 10 * 60 * 1000),
            provider: ProviderEnum.System
        }]
    })
    await sendOTP(email, otp);
    return user
}

export const login = async (inputs) => {
    const { email, password } = inputs;
    const account = await findOne(
        {
            model: UserModel,
            filter: { email },
            select: '',
            option: {
                lean: true,
            }
        }
    );
    if (!account) {
        return NotFoundException({ message: 'invalid login credentials or invalid login approach' })
    }
    let match = await compareHash({ plainText: password, cipherText: account.password })
    if (!match) {
        return NotFoundException({ message: 'invalid login credentials or invalid login approach' })
    }
    account.phone = await decrypt(account.phone)
    return account
}