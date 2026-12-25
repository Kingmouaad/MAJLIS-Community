// One home for every number the browser and the server must agree on.
export const MAX_BODY = 500;
export const MAX_PHOTOS = 4;
/** What the browser may pick. It is shrunk before it is sent. */
export const MAX_PICKED_BYTES = 20 * 1024 * 1024;
/** What the server accepts. Four of these fit in the 4.5 MB that Vercel allows per request. */
export const MAX_PHOTO_BYTES = 1024 * 1024;
export const MAX_ALT = 120;
export const MAX_NAME = 50;
export const MAX_BIO = 160;
export const MIN_PASSWORD = 8;
