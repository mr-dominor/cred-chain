import stringify from "fast-json-stable-stringify";
import * as CryptoJS from "crypto-js";

export const getKey = (userId: string) => {
  return CryptoJS.SHA256(userId).toString();
};

export const encryptPayload = (payload: any, userId: string) => {
  const key = getKey(userId);
  return CryptoJS.AES.encrypt(JSON.stringify(payload), key).toString();
};

export const decryptPayload = (encrypted: string, userId: string) => {
  const key = getKey(userId);
  const bytes = CryptoJS.AES.decrypt(encrypted, key);
  return JSON.parse(bytes.toString(CryptoJS.enc.Utf8));
};

export const generateHash = (payload: any) => {
  return CryptoJS.SHA256(stringify(payload)).toString();
};