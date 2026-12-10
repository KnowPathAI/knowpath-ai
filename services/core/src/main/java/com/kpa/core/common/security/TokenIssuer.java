package com.kpa.core.common.security;

import com.nimbusds.jose.jwk.RSAKey;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import com.nimbusds.jose.jwk.source.JWKSource;
import com.nimbusds.jose.proc.SecurityContext;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.JwsAlgorithm;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.stereotype.Service;

/**
 * Mints every access token core issues: end-user login tokens AND the short-lived internal
 * token services/ai uses to call back into core. Same issuer, same key, different claims
 * ({@code aud}) — services/ai's SecurityConfig-equivalent only accepts {@code aud=kpa-internal}.
 */
@Service
public class TokenIssuer {

    public static final String AUDIENCE_WEB = "kpa-web";
    public static final String AUDIENCE_INTERNAL = "kpa-internal";

    private final JwtEncoder encoder;
    private final String issuer;
    private final Duration accessTtl;
    private final Duration internalTtl;

    public TokenIssuer(
            JwtKeyService keyService,
            @Value("${kpa.security.jwt.issuer:http://localhost:8080}") String issuer,
            @Value("${kpa.security.jwt.access-ttl:15m}") Duration accessTtl,
            @Value("${kpa.security.jwt.internal-ttl:1m}") Duration internalTtl) {
        JWKSource<SecurityContext> jwkSource = new ImmutableJWKSet<>(
                new com.nimbusds.jose.jwk.JWKSet(new RSAKey.Builder(keyService.publicKey())
                        .privateKey(keyService.privateKey())
                        .keyID(keyService.keyId())
                        .build()));
        this.encoder = new NimbusJwtEncoder(jwkSource);
        this.issuer = issuer;
        this.accessTtl = accessTtl;
        this.internalTtl = internalTtl;
    }

    public String issueUserToken(String userId, List<String> roles) {
        return encode(userId, roles, AUDIENCE_WEB, accessTtl);
    }

    public String issueInternalToken(String userId, String workspaceId, List<String> roles) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(issuer)
                .audience(List.of(AUDIENCE_INTERNAL))
                .subject(userId)
                .claim("workspace_id", workspaceId)
                .claim("roles", roles)
                .issuedAt(now)
                .expiresAt(now.plus(internalTtl))
                .build();
        return encoder.encode(JwtEncoderParameters.from(header(), claims)).getTokenValue();
    }

    private String encode(String subject, List<String> roles, String audience, Duration ttl) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(issuer)
                .audience(List.of(audience))
                .subject(subject)
                .claim("roles", roles)
                .issuedAt(now)
                .expiresAt(now.plus(ttl))
                .build();
        return encoder.encode(JwtEncoderParameters.from(header(), claims)).getTokenValue();
    }

    private JwsHeader header() {
        return JwsHeader.with((JwsAlgorithm) SignatureAlgorithm.RS256).build();
    }
}
