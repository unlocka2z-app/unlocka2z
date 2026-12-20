package com.unlocka2z.app;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Message;
import android.webkit.CookieManager;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.Toast;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebChromeClient;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {
    private static final String APP_URL = "https://unlocka2z.pages.dev/";
    private static final String APP_HOST = "unlocka2z.pages.dev";
    private long lastBackPressMs = 0;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (getBridge() == null) {
            return;
        }

        // Style status bar to match app theme
        getWindow().setStatusBarColor(Color.parseColor("#059669"));
        WindowInsetsControllerCompat controller =
            new WindowInsetsControllerCompat(getWindow(), getWindow().getDecorView());
        controller.setAppearanceLightStatusBars(false);

        WebView webView = getBridge().getWebView();
        if (webView != null) {
            WebSettings settings = webView.getSettings();
            settings.setJavaScriptEnabled(true);
            settings.setDomStorageEnabled(true);
            settings.setDatabaseEnabled(true);
            settings.setAllowFileAccess(false);
            settings.setAllowContentAccess(true);
            settings.setSupportZoom(false);
            settings.setBuiltInZoomControls(false);
            settings.setDisplayZoomControls(false);
            settings.setSupportMultipleWindows(true);
            settings.setJavaScriptCanOpenWindowsAutomatically(true);
            settings.setOverScrollMode(WebView.OVER_SCROLL_NEVER);

            // Persist login cookies and session state across restarts
            CookieManager cookieManager = CookieManager.getInstance();
            cookieManager.setAcceptCookie(true);
            cookieManager.setAcceptThirdPartyCookies(webView, true);

            // Use Capacitor BridgeWebViewClient so internal navigation & plugins work seamlessly
            getBridge().setWebViewClient(new BridgeWebViewClient(getBridge()) {
                @Override
                public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                    Uri uri = request.getUrl();
                    if (uri == null) {
                        return false;
                    }
                    return handleExternalOrSpecialUrl(uri);
                }

                @Override
                public void onReceivedError(
                    WebView view,
                    WebResourceRequest request,
                    WebResourceError error
                ) {
                    if (request.isForMainFrame()) {
                        String offlineHtml =
                            "<!doctype html><html lang='bn'><head><meta charset='UTF-8'>"
                            + "<meta name='viewport' content='width=device-width,initial-scale=1'>"
                            + "<style>"
                            + "body{font-family:sans-serif;display:flex;flex-direction:column;align-items:center;"
                            + "justify-content:center;min-height:100vh;margin:0;padding:24px;text-align:center;"
                            + "background:#0f172a;color:#f8fafc;}"
                            + "h2{margin:0 0 8px;font-size:20px;}"
                            + "p{margin:0;color:#cbd5e1;font-size:14px;line-height:1.6;max-width:280px;}"
                            + "button{margin-top:20px;padding:12px 24px;border:0;border-radius:10px;"
                            + "background:#059669;color:#fff;font-size:15px;font-weight:600;}"
                            + "</style></head><body>"
                            + "<h2>সংযোগ পাওয়া যায়নি</h2>"
                            + "<p>ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।</p>"
                            + "<button onclick='location.replace(\"" + APP_URL + "\")'>আবার চেষ্টা করুন</button>"
                            + "</body></html>";
                        view.loadDataWithBaseURL(null, offlineHtml, "text/html", "UTF-8", null);
                    }
                }
            });

            // Handle target="_blank" and window.open() links properly without freezing
            webView.setWebChromeClient(new BridgeWebChromeClient(getBridge()) {
                @Override
                public boolean onCreateWindow(
                    WebView view,
                    boolean isDialog,
                    boolean isUserGesture,
                    Message resultMsg
                ) {
                    WebView tempWebView = new WebView(view.getContext());
                    tempWebView.setWebViewClient(new android.webkit.WebViewClient() {
                        @Override
                        public boolean shouldOverrideUrlLoading(
                            WebView innerView,
                            WebResourceRequest request
                        ) {
                            Uri target = request.getUrl();
                            if (target != null && !handleExternalOrSpecialUrl(target)) {
                                view.loadUrl(target.toString());
                            }
                            innerView.destroy();
                            return true;
                        }
                    });
                    WebView.WebViewTransport transport = (WebView.WebViewTransport) resultMsg.obj;
                    transport.setWebView(tempWebView);
                    resultMsg.sendToTarget();
                    return true;
                }
            });
        }

        // Proper Android hardware back button navigation (works with SPA history)
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView currentWebView = getBridge().getWebView();
                if (currentWebView != null && currentWebView.canGoBack()) {
                    currentWebView.goBack();
                } else {
                    long now = System.currentTimeMillis();
                    if (now - lastBackPressMs < 2000) {
                        finish();
                    } else {
                        lastBackPressMs = now;
                        Toast.makeText(
                            MainActivity.this,
                            "অ্যাপ থেকে বের হতে আবার ব্যাক বাটনে চাপ দিন",
                            Toast.LENGTH_SHORT
                        ).show();
                    }
                }
            }
        });
    }

    private boolean handleExternalOrSpecialUrl(Uri uri) {
        String scheme = uri.getScheme() != null ? uri.getScheme().toLowerCase() : "";
        String host = uri.getHost() != null ? uri.getHost().toLowerCase() : "";

        // Native device schemes: dialer, email, SMS, WhatsApp, Telegram, Play Store, intent://
        if ("tel".equals(scheme)
            || "mailto".equals(scheme)
            || "sms".equals(scheme)
            || "whatsapp".equals(scheme)
            || "tg".equals(scheme)
            || "market".equals(scheme)) {
            return openExternalIntent(new Intent(Intent.ACTION_VIEW, uri));
        }

        if ("intent".equals(scheme)) {
            try {
                Intent parsed = Intent.parseUri(uri.toString(), Intent.URI_INTENT_SCHEME);
                if (parsed.resolveActivity(getPackageManager()) != null) {
                    startActivity(parsed);
                    return true;
                }
                String fallbackUrl = parsed.getStringExtra("browser_fallback_url");
                if (fallbackUrl != null && !fallbackUrl.isEmpty()) {
                    WebView webView = getBridge().getWebView();
                    if (webView != null) {
                        webView.loadUrl(fallbackUrl);
                    }
                    return true;
                }
            } catch (Exception ignored) {
                return true;
            }
            return true;
        }

        // Open known external social/chat links in their native apps
        if (host.equals("wa.me")
            || host.endsWith(".whatsapp.com")
            || host.equals("whatsapp.com")
            || host.equals("t.me")
            || host.endsWith(".telegram.me")
            || host.equals("play.google.com")) {
            return openExternalIntent(new Intent(Intent.ACTION_VIEW, uri));
        }

        // Keep UnlockA2Z and Cloudflare Pages navigation inside the APK WebView
        if ("https".equals(scheme) || "http".equals(scheme)) {
            if (host.equals(APP_HOST)
                || host.endsWith("." + APP_HOST)
                || host.endsWith(".pages.dev")) {
                return false;
            }
            // Keep general https/http redirects inside WebView unless user opens external chat/store
            return false;
        }

        return false;
    }

    private boolean openExternalIntent(Intent intent) {
        try {
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(intent);
            return true;
        } catch (ActivityNotFoundException e) {
            Toast.makeText(this, "প্রয়োজনীয় অ্যাপটি ফোনে পাওয়া যায়নি", Toast.LENGTH_SHORT).show();
            return true;
        }
    }
}
