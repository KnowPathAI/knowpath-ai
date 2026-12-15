package com.kpa.core.common.error;

import org.springframework.http.HttpStatus;

/** Base type for business-rule failures any module can throw. Caught by {@link GlobalExceptionHandler}. */
public class DomainException extends RuntimeException {

    private final ErrorCode errorCode;

    public DomainException(ErrorCode errorCode, Object... args) {
        super(String.format(errorCode.messageTemplate(), args));
        this.errorCode = errorCode;
    }

    public ErrorCode errorCode() {
        return errorCode;
    }

    public HttpStatus status() {
        return errorCode.httpStatus();
    }

    public static DomainException notFound(String what) {
        return new DomainException(CommonErrorCode.NOT_FOUND, what);
    }

    public static DomainException conflict(String detail) {
        return new DomainException(CommonErrorCode.CONFLICT, detail);
    }

    public static DomainException forbidden(String detail) {
        return new DomainException(CommonErrorCode.FORBIDDEN, detail);
    }
}
