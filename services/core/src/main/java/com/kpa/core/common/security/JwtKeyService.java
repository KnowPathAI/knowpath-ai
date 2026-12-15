package com.kpa.core.common.security;

import com.nimbusds.jose.jwk.KeyUse;
import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.gen.RSAKeyGenerator;
import java.security.interfaces.RSAPrivateKey;
import java.security.interfaces.RSAPublicKey;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

/**
 * Holds the RSA key pair core uses to sign every access token (end-user login AND the internal
 * token services/ai verifies) and to publish /.well-known/jwks.json. One key pair, one JWKS —
 * apps/web and services/ai both trust core as the single issuer.
 *
 * <p>If {@code kpa.security.jwt.private-key} / {@code public-key} (PEM) are not set, a key pair is
 * generated at startup — fine for local dev, NOT for a real deployment (tokens won't survive a
 * restart). Set real PEM-encoded keys via env vars outside dev.
 */
@Service
public class JwtKeyService {

    private final RSAKey rsaKey;

    public JwtKeyService(
            @Value("${kpa.security.jwt.private-key:}") String privateKeyPem,
            @Value("${kpa.security.jwt.public-key:}") String publicKeyPem) {
        this.rsaKey = (privateKeyPem.isBlank() || publicKeyPem.isBlank())
                ? generateDevKey()
                : PemKeys.toRsaKey(privateKeyPem, publicKeyPem);
    }

    public RSAPublicKey publicKey() {
        try {
            return rsaKey.toRSAPublicKey();
        } catch (Exception e) {
            throw new IllegalStateException("Invalid RSA public key", e);
        }
    }

    public RSAPrivateKey privateKey() {
        try {
            return rsaKey.toRSAPrivateKey();
        } catch (Exception e) {
            throw new IllegalStateException("Invalid RSA private key", e);
        }
    }

    public String keyId() {
        return rsaKey.getKeyID();
    }

    public RSAKey publicJwk() {
        return rsaKey.toPublicJWK();
    }

    private static RSAKey generateDevKey() {
        try {
            return new RSAKeyGenerator(2048)
                    .keyUse(KeyUse.SIGNATURE)
                    .keyID(UUID.randomUUID().toString())
                    .generate();
        } catch (Exception e) {
            throw new IllegalStateException("Could not generate dev RSA key pair", e);
        }
    }
}
