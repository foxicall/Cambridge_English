package io.github.foxicall.speakup;

import org.json.JSONException;
import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import javax.net.ssl.HttpsURLConnection;

/** Only the verifier receives a purchase token. Publisher credentials and ACK stay on the server. */
final class PlayVerifier {
    private static HttpsURLConnection open(String method) throws IOException {
        HttpsURLConnection request = (HttpsURLConnection) new URL(BuildConfig.VERIFIER).openConnection();
        request.setRequestMethod(method);
        request.setConnectTimeout(6000);
        request.setReadTimeout(16000);
        request.setUseCaches(false);
        request.setInstanceFollowRedirects(false);
        return request;
    }

    static boolean available() {
        try {
            HttpsURLConnection request = open("HEAD");
            try {
                int code = request.getResponseCode();
                return Subscription.trustedBackend(BuildConfig.PLAY_MODE, request.getHeaderField("X-Play-Mode"),
                    request.getHeaderField("X-Play-Package"), code, BuildConfig.APPLICATION_ID);
            } finally {
                request.disconnect();
            }
        } catch (IOException unavailable) { return false; }
    }

    static String verifiedExpiry(Subscription plan, String token) throws IOException, JSONException {
        byte[] body = new JSONObject().put("productId", plan.product).put("purchaseToken", token)
            .toString().getBytes(StandardCharsets.UTF_8);
        HttpsURLConnection request = open("POST");
        try {
            request.setRequestProperty("Content-Type", "application/json");
            request.setDoOutput(true);
            request.setFixedLengthStreamingMode(body.length);
            try (OutputStream out = request.getOutputStream()) { out.write(body); }
            if (request.getResponseCode() != 200) throw new IOException("Verification failed");
            ByteArrayOutputStream bytes = new ByteArrayOutputStream();
            try (InputStream in = request.getInputStream()) {
                byte[] chunk = new byte[512];
                int n;
                while ((n = in.read(chunk)) != -1) {
                    if (bytes.size() + n > 2048) throw new IOException("Invalid response");
                    bytes.write(chunk, 0, n);
                }
            }
            JSONObject data = new JSONObject(bytes.toString("UTF-8"));
            if (!(data.get("active") instanceof Boolean)) throw new IOException("Invalid status");
            String expiry = data.getString("expiresAt");
            return Subscription.entitled(data.getBoolean("active"), expiry, Instant.now()) ? expiry : null;
        } finally {
            request.disconnect();
        }
    }
}
