package com.kpa.core.common.error;

import org.springframework.http.HttpStatus;

/**
 * Contract every error-code enum implements. {@code code()} is the stable, machine-readable value the
 * frontend switches on (sent as the ProblemDetail {@code code} property, see {@link GlobalExceptionHandler});
 * {@code messageTemplate()} is the human-readable detail, formatted with the arguments the throw site passes.
 *
 * <p>{@link CommonErrorCode} holds cross-cutting codes. Each module declares its own enum implementing this
 * interface (e.g. {@code WikiErrorCode}) so people editing different modules never touch the same file.
 */
public interface ErrorCode {

    HttpStatus httpStatus();

    String code();

    String messageTemplate();
}
