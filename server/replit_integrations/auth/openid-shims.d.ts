declare module 'openid-client' {
  export type TokenEndpointResponse = any;
  export type TokenEndpointResponseHelpers = any;
  export function discovery(...args: any[]): Promise<any>;
  export function buildEndSessionUrl(...args: any[]): any;
  export function refreshTokenGrant(...args: any[]): Promise<any>;
  const _default: any;
  export default _default;
}

declare module 'openid-client/passport' {
  export const Strategy: any;
  export type VerifyFunction = (...args: any[]) => any;
}
