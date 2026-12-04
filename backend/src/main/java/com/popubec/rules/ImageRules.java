package com.popubec.rules;

import com.popubec.exception.ApiException;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;

/**
 * Pictures are stored as small "data:image/...;base64,..." strings. The React app shrinks them
 * before sending, so this only checks that the value really is an image and not too large.
 */
public final class ImageRules {

    /** About 500 KB of image data once encoded. */
    public static final int MAX_LENGTH = 700_000;

    private static final List<String> PREFIXES = List.of(
        "data:image/jpeg;base64,",
        "data:image/png;base64,",
        "data:image/webp;base64,",
        "data:image/gif;base64,");

    private ImageRules() {}

    /** Returns "" for no picture, the trimmed value for a valid one, and rejects anything else. */
    public static String clean(String value, String field) {
        if (value == null || value.isBlank()) return "";
        String image = value.trim();
        if (PREFIXES.stream().noneMatch(image::startsWith)) {
            throw invalid(field, "Use a JPG, PNG, WebP or GIF image.");
        }
        if (image.length() > MAX_LENGTH) {
            throw invalid(field, "That picture is too large. Try a smaller one.");
        }
        return image;
    }

    private static ApiException invalid(String field, String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, message, Map.of(field, message));
    }
}
