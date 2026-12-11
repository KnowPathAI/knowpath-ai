package com.kpa.core.common.error;

import org.springframework.http.HttpStatus;

/** Cross-cutting error codes. Module-specific codes live in the module's own enum, not here. */
public enum CommonErrorCode implements ErrorCode {
    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "validation_failed", "Invalid request fields"),
    NOT_FOUND(HttpStatus.NOT_FOUND, "not_found", "%s not found"),
    CONFLICT(HttpStatus.CONFLICT, "conflict", "%s"),
    FORBIDDEN(HttpStatus.FORBIDDEN, "forbidden", "%s"),
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "unauthorized", "Invalid or expired credentials"),
    INTERNAL_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "internal_error", "Unexpected server error");

    private final HttpStatus httpStatus;
    private final String code;
    private final String messageTemplate;

    CommonErrorCode(HttpStatus httpStatus, String code, String messageTemplate) {
        this.httpStatus = httpStatus;
        this.code = code;
        this.messageTemplate = messageTemplate;
    }

    @Override
    public HttpStatus httpStatus() {
        return httpStatus;
    }

    @Override
    public String code() {
        return code;
    }

    @Override
    public String messageTemplate() {
        return messageTemplate;
    }
}
