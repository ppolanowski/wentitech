package com.wentitech.kadr;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import android.window.OnBackInvokedDispatcher;

import org.json.JSONObject;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Collections;
import java.util.Locale;
import java.util.Map;

/** Powłoka: ładuje aplikację z zasobów paczki i daje jej to, czego nie ma sama strona. */
public class MainActivity extends Activity {
    private static final String HOST = "kadr.local", HOME = "https://" + HOST + "/index.html";
    private static final int PICK = 1, SAVE = 2, NOTIFY = 3, MAX_SHARED = 25 * 1024 * 1024;
    private static final Map<String, String> MIME = Map.of("html", "text/html", "js", "text/javascript", "css", "text/css",
            "woff2", "font/woff2", "ttf", "font/ttf", "txt", "text/plain", "json", "application/json");

    private FrameLayout root;
    private WebView web;
    private ValueCallback<Uri[]> picker;
    private byte[] pending;
    private String shared;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true); // dla tests/phone.cjs
        root = new FrameLayout(this);
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, in) -> {
                Insets i = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(i.left, i.top, i.right, i.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::back);
        }
        if (state == null) readShared(getIntent());
        startWeb();
    }

    @SuppressLint("SetJavaScriptEnabled") // ładowany jest wyłącznie kod z paczki aplikacji
    private void startWeb() {
        web = new WebView(this);
        web.setBackgroundColor(Color.TRANSPARENT);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setMediaPlaybackRequiresUserGesture(true);
        web.addJavascriptInterface(new Bridge(), "KadrAndroid");
        web.setWebViewClient(new Client());
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (picker != null) picker.onReceiveValue(null);
                picker = cb;
                String[] accept = params.getAcceptTypes();
                boolean image = accept.length > 0 && accept[0].startsWith("image/");
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(image ? "image/*" : "*/*");
                if (!launch(i, PICK)) { picker = null; return false; }
                return true;
            }
        });
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        web.loadUrl(HOME);
    }

    private class Client extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if ("blob".equals(u.getScheme()) || "data".equals(u.getScheme())) return null;
            String path = u.getPath() == null || u.getPath().equals("/") ? "/index.html" : u.getPath();
            if ("https".equals(u.getScheme()) && HOST.equals(u.getHost()) && !path.contains("..")) {
                String ext = path.substring(path.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
                try {
                    InputStream in = getAssets().open("www" + path, AssetManager.ACCESS_STREAMING);
                    String mime = MIME.getOrDefault(ext, "application/octet-stream");
                    boolean text = mime.startsWith("text/") || mime.endsWith("json");
                    return new WebResourceResponse(mime, text ? "utf-8" : null, 200, "OK", Collections.singletonMap("Cache-Control", "no-cache"), in);
                } catch (IOException ignored) { /* niżej odpowiadamy 404 */ }
            }
            return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            if (HOST.equals(r.getUrl().getHost())) return false;
            openWeb(r.getUrl());
            return true;
        }

        @Override
        public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            root.removeView(v);
            v.destroy();
            startWeb(); // tekst jest już zapisany, wystarczy wczytać go ponownie
            return true;
        }
    }

    private void back() {
        web.evaluateJavascript("!!(window.kadrBack&&window.kadrBack())", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }

    @SuppressLint("GestureBackNavigation") // Android 13+ korzysta z OnBackInvokedDispatcher
    @Override
    public void onBackPressed() {
        back();
    }

    @Override
    protected void onPause() {
        web.evaluateJavascript("window.kadrFlush&&window.kadrFlush()", null);
        super.onPause();
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        if (readShared(i)) web.evaluateJavascript("window.kadrShared&&window.kadrShared()", null);
    }

    @Override
    protected void onDestroy() {
        root.removeView(web);
        web.destroy();
        super.onDestroy();
    }

    private boolean readShared(Intent i) {
        if (i == null || !Intent.ACTION_SEND.equals(i.getAction())) return false;
        try {
            Uri img = i.getParcelableExtra(Intent.EXTRA_STREAM);
            String type = i.getType();
            JSONObject o = new JSONObject();
            if (img != null && type != null && type.startsWith("image/")) {
                // Tylko treść od innej aplikacji: ścieżki plików i własny provider są odrzucane.
                if (!"content".equals(img.getScheme()) || ShareProvider.AUTHORITY.equals(img.getAuthority())) return false;
                try (InputStream in = getContentResolver().openInputStream(img)) {
                    byte[] b = in == null ? null : read(in);
                    if (b == null) return false;
                    o.put("image", "data:image/png;base64," + Base64.encodeToString(b, Base64.NO_WRAP));
                }
            } else {
                String t = i.getStringExtra(Intent.EXTRA_TEXT);
                if (t == null) return false;
                o.put("text", t);
            }
            shared = o.toString();
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    private static byte[] read(InputStream in) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[65536];
        for (int n; (n = in.read(buf)) > 0; ) {
            out.write(buf, 0, n);
            if (out.size() > MAX_SHARED) return null;
        }
        return out.toByteArray();
    }

    private boolean launch(Intent i, int code) {
        try {
            if (code == 0) startActivity(i); else startActivityForResult(i, code);
            return true;
        } catch (ActivityNotFoundException | SecurityException e) {
            say(R.string.no_app);
            return false;
        }
    }

    private void openWeb(Uri u) {
        if ("https".equals(u.getScheme())) launch(new Intent(Intent.ACTION_VIEW, u).addCategory(Intent.CATEGORY_BROWSABLE), 0);
    }

    private void say(int id) {
        Toast.makeText(this, id, Toast.LENGTH_LONG).show();
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        Uri u = result == RESULT_OK && data != null ? data.getData() : null;
        if (code == PICK && picker != null) {
            picker.onReceiveValue(u == null ? null : new Uri[]{u});
            picker = null;
        } else if (code == SAVE) {
            byte[] b = pending;
            pending = null;
            if (u == null) return;
            try (OutputStream out = getContentResolver().openOutputStream(u, "wt")) {
                if (b == null || out == null) throw new IOException();
                out.write(b);
                say(R.string.saved);
            } catch (IOException | SecurityException e) {
                say(R.string.not_saved);
            }
        }
    }

    /** Metody widoczne w JavaScripcie jako window.KadrAndroid. */
    private class Bridge {
        @JavascriptInterface
        public void copy(String text) {
            runOnUiThread(() -> getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Kadr", text)));
        }

        @JavascriptInterface
        public void saveFile(String name, String mime, String base64) {
            byte[] b = Base64.decode(base64, Base64.DEFAULT);
            runOnUiThread(() -> {
                pending = b;
                launch(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(mime).putExtra(Intent.EXTRA_TITLE, name), SAVE);
            });
        }

        @JavascriptInterface
        public void share(String title, String text, String png) {
            Intent i = new Intent(Intent.ACTION_SEND).putExtra(Intent.EXTRA_TEXT, text).putExtra(Intent.EXTRA_SUBJECT, title);
            boolean image = png != null && !png.isEmpty();
            if (image) {
                File f = new File(getCacheDir(), ShareProvider.FILE);
                try (FileOutputStream out = new FileOutputStream(f)) {
                    out.write(Base64.decode(png, Base64.DEFAULT));
                } catch (IOException e) {
                    runOnUiThread(() -> say(R.string.not_saved));
                    return;
                }
                // Znacznik czasu w adresie, żeby odbiorca nie pokazał poprzedniego kadru z pamięci.
                Uri u = Uri.parse("content://" + ShareProvider.AUTHORITY + "/" + System.currentTimeMillis() + "/" + ShareProvider.FILE);
                i.setType("image/png").putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                i.setClipData(ClipData.newUri(getContentResolver(), title, u));
                copy(text);
            } else {
                i.setType("text/plain");
            }
            runOnUiThread(() -> {
                if (image) say(R.string.copied_too);
                launch(Intent.createChooser(i, getString(R.string.share_to)), 0);
            });
        }

        @JavascriptInterface
        public String takeShared() {
            String s = shared;
            shared = null;
            return s;
        }

        @JavascriptInterface
        public void openLink(String url) {
            runOnUiThread(() -> openWeb(Uri.parse(url)));
        }

        @JavascriptInterface
        public void haptic() {
            runOnUiThread(() -> web.performHapticFeedback(Build.VERSION.SDK_INT >= 30 ? HapticFeedbackConstants.CONFIRM : HapticFeedbackConstants.VIRTUAL_KEY));
        }

        @JavascriptInterface
        @SuppressWarnings("deprecation") // jedyna droga na Androidzie 10
        public void setDark(boolean dark) {
            runOnUiThread(() -> {
                root.setBackgroundColor(dark ? 0xFF0E0E0E : Color.WHITE);
                if (Build.VERSION.SDK_INT >= 30) {
                    int m = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                    WindowInsetsController c = getWindow().getInsetsController();
                    if (c != null) c.setSystemBarsAppearance(dark ? 0 : m, m);
                } else {
                    getWindow().getDecorView().setSystemUiVisibility(dark ? 0 : View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
                    getWindow().setStatusBarColor(dark ? 0xFF0E0E0E : Color.WHITE);
                    getWindow().setNavigationBarColor(dark ? 0xFF0E0E0E : Color.WHITE);
                }
            });
        }

        @JavascriptInterface
        public void setReminder(boolean on, int hour, int minute, String days, String text) {
            Reminder.save(MainActivity.this, on, hour, minute, days, text);
            if (on && Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, NOTIFY));
            }
        }
    }
}
