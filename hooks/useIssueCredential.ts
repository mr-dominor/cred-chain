import { useState } from "react";
import * as Crypto from "expo-crypto";
import { issueCredentialToDB } from "@/services/credentialService";
import { encryptPayload } from "@/utils/crypto";

export const useIssueCredential = (userId: string) => {
  const [loading, setLoading] = useState(false);

  const issueCredential = async ({
    subjectId,
    title,
    type,
    payload,
  }: any) => {
    setLoading(true);

    try {
      const parsedPayload = JSON.parse(payload);

      // 🔐 encrypt sensitive data
      const encryptedPayload = encryptPayload(parsedPayload, userId);

      // 🔒 hash original payload
      const hash = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        JSON.stringify(parsedPayload)
      );

      const dbPayload = {
        issuer_id: userId,
        subject_identifier: subjectId,
        credential_type: type,
        title,

        json_payload: encryptedPayload,
        hash,
      };

      await issueCredentialToDB(dbPayload);

      return { success: true };
    } catch (e: any) {
      return { success: false, error: e.message };
    } finally {
      setLoading(false);
    }
  };

  return { issueCredential, loading };
};