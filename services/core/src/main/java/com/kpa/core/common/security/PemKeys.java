package com.kpa.core.common.security;

import com.nimbusds.jose.jwk.KeyUse;
import com.nimbusds.jose.jwk.RSAKey;
import java.security.KeyFactory;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;
import java.util.UUID;

/** Parses PEM-encoded RSA keys (PKCS8 private, X.509 public) from env/config into a {@link RSAKey}. */
final class PemKeys {

    private PemKeys() {}

    static RSAKey toRsaKey(String privateKeyPem, String publicKeyPem) {
        try {
            RSAPrivateKey privateKey = (RSAPrivateKey) KeyFactory.getInstance("RSA")
                    .generatePrivate(new PKCS8EncodedKeySpec(decode(privateKeyPem)));
            RSAPublicKey publicKey = (RSAPublicKey) KeyFactory.getInstance("RSA")
                    .generatePublic(new X509EncodedKeySpec(decode(publicKeyPem)));
            return new RSAKey.Builder(publicKey)
                    .privateKey(privateKey)
                    .keyUse(KeyUse.SIGNATURE)
                    .keyID(UUID.nameUUIDFromBytes(publicKeyPem.getBytes()).toString())
                    .build();
        } catch (Exception e) {
            throw new IllegalStateException("Invalid configured RSA key pair (kpa.security.jwt.*)", e);
        }
    }

    private static byte[] decode(String pem) {
        String cleaned = pem.replaceAll("-----(BEGIN|END)[^-]+-----", "").replaceAll("\\s", "");
        return Base64.getDecoder().decode(cleaned);
    }
}
