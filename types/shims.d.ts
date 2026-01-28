declare module 'nodemailer';
declare module 'uuid';
declare module 'openid-client';
declare module 'openid-client/passport';
declare module 'passport';

declare module 'openid-client' {
  export type TokenEndpointResponse = any;
  export type TokenEndpointResponseHelpers = any;
  export function discovery(...args: any[]): Promise<any>;
  const _default: any;
  export default _default;
}

declare module 'openid-client/passport' {
  export const Strategy: any;
  export type VerifyFunction = (...args: any[]) => any;
}

declare global {
  namespace Express {
    interface User { [key: string]: any }
    interface Request {
      isAuthenticated?: () => boolean;
      logout?: (cb?: () => void) => void;
      user?: any;
    }
  }
}

export {};
