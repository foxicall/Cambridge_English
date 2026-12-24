package io.github.foxicall.speakup;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintManager;
import android.view.WindowInsets;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.webkit.JavaScriptReplyProxy;
import androidx.webkit.WebMessageCompat;
import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewCompat;
import androidx.webkit.WebViewFeature;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** The WebView runs only our bundled application, even when completely offline. */
public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://appassets.androidplatform.net";
    private static final String ROOT = "/Cambridge_English/";
    private static final int MIC = 1, IMPORT = 2, EXPORT = 3;
    private final ExecutorService files = Executors.newSingleThreadExecutor();
    private PermissionRequest pendingMic;
    private ValueCallback<Uri[]> filePicker;
    private byte[] backup;
    private WebView browser;
    private PlayBilling billing;

    private static boolean local(Uri url) {
        return "https".equals(url.getScheme()) && "appassets.androidplatform.net".equals(url.getEncodedAuthority());
    }

    private static boolean isApp(String path) {
        return ROOT.equals(path) || (ROOT + "index.html").equals(path);
    }

    private static boolean learner(WebView view) {
        if (view.getUrl() == null) return false;
        Uri url = Uri.parse(view.getUrl());
        return local(url) && isApp(url.getEncodedPath());
    }

    // Javascript is restricted to packaged assets by LocalPages, a restrictive CSP,
    // a top-frame bridge, and the navigation allowlist.
    @android.annotation.SuppressLint("SetJavaScriptEnabled")
    @Override protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout frame = new FrameLayout(this);
        frame.setBackgroundColor(getColor(R.color.paper));
        browser = new WebView(this);
        browser.setBackgroundColor(getColor(R.color.paper));
        if (Build.VERSION.SDK_INT >= 35) {
            frame.setOnApplyWindowInsetsListener((view, insets) -> {
                Insets bars = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
        WebSettings settings = browser.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(false);
        browser.setWebChromeClient(new Controls());
        browser.setWebViewClient(new LocalPages());
        if (WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) {
            billing = new PlayBilling(this);
            listen("SpeakUpPlay", billing::receive);
            listen("SpeakUpDevice", this::deviceAction);
        }
        frame.addView(browser);
        setContentView(frame);
        browser.loadUrl(ORIGIN + ROOT);
    }

    private interface Handler { void accept(String value, JavaScriptReplyProxy reply); }

    private void listen(String name, Handler action) {
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.WEB_MESSAGE_LISTENER)) return;
        WebViewCompat.addWebMessageListener(browser, name, Collections.singleton(ORIGIN),
            (view, message, origin, main, reply) -> {
                if (!main || !local(origin) || !learner(view)
                    || message.getType() != WebMessageCompat.TYPE_STRING) return;
                String value = message.getData();
                if (value != null) action.accept(value, reply);
            });
    }

    private class LocalPages extends WebViewClient {
        final WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
            .addPathHandler(ROOT, new WebViewAssetLoader.AssetsPathHandler(MainActivity.this)).build();

        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            String path = url.getEncodedPath();
            if (local(url) && "GET".equals(request.getMethod()) && path != null
                && path.startsWith(ROOT) && !path.contains("..") && !path.contains("%")) {
                if (ROOT.equals(path)) url = Uri.parse(ORIGIN + ROOT + "index.html");
                if (path.endsWith(".tar.gz")) url = Uri.parse(ORIGIN + path + ".bin");
                WebResourceResponse response = loader.shouldInterceptRequest(url);
                if (response != null && response.getData() != null) {
                    if (path.endsWith(".tar.gz")) response.setMimeType("application/gzip");
                    if (path.endsWith(".js")) response.setMimeType("application/javascript");
                    if (path.endsWith(".wasm")) response.setMimeType("application/wasm");
                    if (isApp(path) || path.endsWith(".html")) {
                        // Vosk 0.0.8 uses generated Emscripten wrappers in a blob worker.
                        // Only packaged scripts can load. Block remote code, HTML, and frames.
                        response.setResponseHeaders(Collections.singletonMap("Content-Security-Policy",
                            "default-src 'self'; script-src 'self' blob: 'unsafe-eval'; style-src 'self' 'unsafe-inline'; "
                            + "img-src 'self' blob: data:; media-src 'self' blob: data:; worker-src 'self' blob:; "
                            + "connect-src 'self' blob: data:; frame-src 'none'; object-src 'none'; form-action 'none'"));
                    }
                    return response;
                }
            }
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Unavailable",
                Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            if (request.isForMainFrame() && local(url)
                && (isApp(url.getEncodedPath()) || (ROOT + "privacy.html").equals(url.getEncodedPath()))) return false;
            Toast.makeText(MainActivity.this, R.string.local_only, Toast.LENGTH_LONG).show();
            return true;
        }

        @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (request.isForMainFrame() && !isFinishing()) {
                new AlertDialog.Builder(MainActivity.this).setMessage(R.string.unavailable)
                    .setPositiveButton(R.string.try_again, (d, which) -> view.loadUrl(ORIGIN + ROOT))
                    .setNegativeButton(android.R.string.cancel, (d, which) -> finish()).show();
            }
        }
    }

    private final class Controls extends WebChromeClient {
        @Override public void onPermissionRequest(PermissionRequest request) {
            String[] resources = request.getResources();
            if (!local(request.getOrigin()) || !learner(browser) || pendingMic != null
                || resources.length != 1 || !PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resources[0])) {
                request.deny();
            } else if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                request.grant(resources);
            } else {
                pendingMic = request;
                requestPermissions(new String[] {Manifest.permission.RECORD_AUDIO}, MIC);
            }
        }

        @Override public void onPermissionRequestCanceled(PermissionRequest request) {
            if (pendingMic == request) pendingMic = null;
        }

        @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
            if (!learner(view) || filePicker != null) return false;
            try {
                startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json"), IMPORT);
                filePicker = callback;
                return true;
            } catch (ActivityNotFoundException e) {
                return false;
            }
        }
    }

    @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(code, permissions, results);
        if (code != MIC || pendingMic == null) return;
        if (results.length == 1 && results[0] == PackageManager.PERMISSION_GRANTED && learner(browser)) {
            pendingMic.grant(new String[] {PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        } else pendingMic.deny();
        pendingMic = null;
    }

    private void deviceAction(String value, JavaScriptReplyProxy unused) {
        if (value.equals("print")) {
            PrintManager printer = getSystemService(PrintManager.class);
            String title = getString(R.string.app_name);
            if (printer != null) printer.print(title, browser.createPrintDocumentAdapter(title), null);
        } else if (value.startsWith("backup:") && backup == null && value.length() <= 8 * 1024 * 1024 + 7) {
            try {
                startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT)
                    .addCategory(Intent.CATEGORY_OPENABLE).setType("application/json")
                    .putExtra(Intent.EXTRA_TITLE, "speakup-progress.json"), EXPORT);
                backup = value.substring(7).getBytes(StandardCharsets.UTF_8);
            } catch (ActivityNotFoundException e) { backupError(); }
        }
    }

    private void backupError() {
        Toast.makeText(this, R.string.backup_failed, Toast.LENGTH_LONG).show();
    }

    @Override protected void onActivityResult(int code, int result, Intent response) {
        super.onActivityResult(code, result, response);
        Uri uri = response != null && result == RESULT_OK ? response.getData() : null;
        boolean safe = uri != null && "content".equals(uri.getScheme());
        if (code == IMPORT && filePicker != null) {
            filePicker.onReceiveValue(safe ? new Uri[] {uri} : null);
            filePicker = null;
        } else if (code == EXPORT && backup != null) {
            byte[] data = backup;
            backup = null;
            if (safe) files.execute(() -> {
                try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                    if (out == null) throw new IOException();
                    out.write(data);
                } catch (IOException | SecurityException e) { runOnUiThread(this::backupError); }
            });
        }
    }

    private void back() {
        if (browser.canGoBack()) browser.goBack();
        else finish();
    }

    // Legacy callback only for API 26–32. API 33+ registers the platform
    // OnBackInvokedDispatcher in onCreate, including Android 16 gestures.
    @android.annotation.SuppressLint("GestureBackNavigation")
    @Override public void onBackPressed() { back(); }

    @Override protected void onResume() {
        super.onResume();
        browser.onResume();
        if (billing != null) billing.resume();
    }

    @Override protected void onPause() {
        browser.onPause();
        super.onPause();
    }

    @Override protected void onDestroy() {
        if (pendingMic != null) pendingMic.deny();
        if (filePicker != null) filePicker.onReceiveValue(null);
        files.shutdown();
        if (billing != null) billing.close();
        browser.destroy();
        super.onDestroy();
    }
}
