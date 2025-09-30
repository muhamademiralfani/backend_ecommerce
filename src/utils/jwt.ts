import jwt, {SignOptions} from 'jsonwebtoken'
import ms from 'ms'

const JWT_SECRET = process.env.JWT_SECRET
if(!JWT_SECRET) {
    throw new Error('JWT_SECRET is missing')
}

const DEFAULT_EXPIRES_IN = '1d' as SignOptions['expiresIn'];


export const signJwt = (
  payload: object,
  expiresIn?: SignOptions['expiresIn']
): string => {
  const options: SignOptions = { expiresIn: expiresIn ?? DEFAULT_EXPIRES_IN };
  return jwt.sign(payload, JWT_SECRET as jwt.Secret, options);
};

export const verifyJwt = (token: string) => jwt.verify(token, JWT_SECRET as jwt.Secret);

