package com.kpa.core.common.error;

import org.springframework.http.HttpStatus;

/**
 * Every {@link DomainException} carries one of these. `code` is the stable, machine-readable
 * value the frontend switches on (sent as the ProblemDetail `code` property — see
 * {@link GlobalExceptionHandler}); `messageTemplate` is the human-readable detail, formatted with
 * whatever arguments the throw site passes in.
 *
 * <p>Same shape as the team's ErrorEnum convention (BRO73/BE) — one central enum, not one per
 * module. Add new codes here as each module is implemented; prefix with the module name
 * (`WIKI_...`, `AUTH_...`) once there's more than a couple so it stays readable.
 */
public enum ErrorCode {
    VALIDATION_FAILED(HttpStatus.BAD_REQUEST, "validation_failed", "Invalid request fields"),
    NOT_FOUND(HttpStatus.NOT_FOUND, "not_found", "%s not found"),
    CONFLICT(HttpStatus.CONFLICT, "conflict", "%s"),
    FORBIDDEN(HttpStatus.FORBIDDEN, "forbidden", "%s"),
    UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "unauthorized", "Invalid or expired credentials"),
    INTERNAL_ERROR(HttpStatus.INTERNAL_SERVER_ERROR, "internal_error", "Unexpected server error");

    private final HttpStatus httpStatus;
    private final String code;
    private final String messageTemplate;

    ErrorCode(HttpStatus httpStatus, String code, String messageTemplate) {
        this.httpStatus = httpStatus;
        this.code = code;
        this.messageTemplate = messageTemplate;
    }

    public HttpStatus httpStatus() {
        return httpStatus;
    }

    public String code() {
        return code;
    }

    public String messageTemplate() {
        return messageTemplate;
    }
}
