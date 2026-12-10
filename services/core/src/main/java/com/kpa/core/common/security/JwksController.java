package com.kpa.core.common.security;

import com.nimbusds.jose.jwk.JWKSet;
import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** Published so services/ai can verify tokens core issued, without sharing a private key/secret. */
@RestController
public class JwksController {

    private final JwtKeyService keyService;

    public JwksController(JwtKeyService keyService) {
        this.keyService = keyService;
    }

    @GetMapping("/.well-known/jwks.json")
    public Map<String, Object> jwks() {
        return new JWKSet(keyService.publicJwk()).toJSONObject();
    }
}
