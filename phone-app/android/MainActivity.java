package app.ancestraly.mobile;

import android.app.Activity;
import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.webkit.WebChromeClient;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.widget.FrameLayout;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Collections;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private WebView screen;
    private PermissionRequest pendingCamera;
    private ValueCallback<Uri[]> pendingPhoto;
    private ProductLookup products;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        products=new ProductLookup(getApplicationContext());
        screen = new WebView(this);
        FrameLayout root = new FrameLayout(this);
        root.addView(screen);
        int launchColor = Color.rgb(158,56,36);
        screen.setBackgroundColor(launchColor);
        getWindow().getDecorView().setBackgroundColor(launchColor);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((view, insets) -> {
                android.graphics.Insets edges = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                view.setPadding(edges.left,edges.top,edges.right,edges.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().getInsetsController().setSystemBarsAppearance(0,
                WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS |
                WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS);
        }
        WebSettings settings = screen.getSettings();
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setBlockNetworkLoads(true);
        screen.setWebChromeClient(new WebChromeClient(){
            @Override public void onPermissionRequest(PermissionRequest req) {
                Uri origin=req.getOrigin();
                if (!"https".equals(origin.getScheme()) || !HOST.equals(origin.getAuthority())
                    || req.getResources().length!=1 || !PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(req.getResources()[0])
                    || pendingCamera!=null) { req.deny();return; }
                if(checkSelfPermission(Manifest.permission.CAMERA)==PackageManager.PERMISSION_GRANTED)
                    req.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                else {
                    pendingCamera=req;
                    requestPermissions(new String[]{Manifest.permission.CAMERA},51);
                }
            }
            @Override public void onPermissionRequestCanceled(PermissionRequest req) {
                if(req==pendingCamera)pendingCamera=null;
            }
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> result,FileChooserParams params) {
                if(pendingPhoto!=null)pendingPhoto.onReceiveValue(null);
                pendingPhoto=result;
                Intent picker=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE);
                try {startActivityForResult(picker,52);}
                catch(android.content.ActivityNotFoundException e){pendingPhoto=null;result.onReceiveValue(null);}
                return true;
            }
        });
        screen.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                return !local(req.getUrl());
            }

            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
                Uri uri = req.getUrl();
                if (!req.isForMainFrame() && "GET".equals(req.getMethod()) &&
                    "images.openfoodfacts.org".equals(uri.getAuthority())) {
                    try { return products.photo(uri.toString()); }
                    catch (IOException missing) { /* Fall through to the local 404. */ }
                }
                if ("https".equals(uri.getScheme()) && HOST.equals(uri.getAuthority()) &&
                    "GET".equals(req.getMethod()) && uri.getPath().matches("/product/[0-9]{8,13}"))
                    return products.get(uri.getLastPathSegment(),"refresh=1".equals(uri.getQuery()));
                String file = uri.getLastPathSegment();
                if (local(uri) && file != null && file.matches("[a-z]+(?:-[a-z]+)*\\.(html|js|css|png|svg|json|bin)")) {
                    String mime = file.endsWith(".css") ? "text/css" : file.endsWith(".js") ? "text/javascript"
                        : file.endsWith(".json") ? "application/json" : file.endsWith(".bin") ? "application/octet-stream"
                        : file.endsWith(".svg") ? "image/svg+xml" : file.endsWith(".png") ? "image/png" : "text/html";
                    try {
                        return new WebResourceResponse(mime, file.endsWith(".png") || file.endsWith(".bin") ? null : "UTF-8", 200, "OK",
                            Collections.singletonMap("Content-Security-Policy",
                              ("ocr-worker.js".equals(file) ? "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'" :
                              "default-src 'self'; img-src 'self' https://images.openfoodfacts.org/images/products/; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")),
                            getAssets().open(file));
                    } catch (IOException missing) { /* Handle missing assets below. */ }
                }
                return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found",
                        Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
            }
        });
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::mobileBack);
        }
        screen.loadUrl("https://" + HOST + "/index.html");
    }

    @Override public void onRequestPermissionsResult(int code,String[] permissions,int[] results){
        super.onRequestPermissionsResult(code,permissions,results);
        if(code==51 && pendingCamera!=null){
            PermissionRequest request=pendingCamera;pendingCamera=null;
            if(results.length==1 && results[0]==PackageManager.PERMISSION_GRANTED)
                request.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
            else request.deny();
        }
    }

    @Override protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        if(code==52 && pendingPhoto!=null){
            Uri uri=result==RESULT_OK && data!=null ? data.getData():null;
            ValueCallback<Uri[]> callback=pendingPhoto; pendingPhoto=null;
            callback.onReceiveValue(uri!=null && "content".equals(uri.getScheme()) ? new Uri[]{uri}:null);
        }
    }

    @Override protected void onPause(){
        screen.evaluateJavascript("if(typeof capture!=='undefined')capture.suspend();if(typeof LabelReader!=='undefined')LabelReader.suspend()",null);
        screen.onPause();super.onPause();
    }
    @Override protected void onResume(){super.onResume();screen.onResume();}

    private static boolean local(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getAuthority())
            && uri.getPathSegments().size() == 1;
    }

    private void mobileBack() {
        screen.evaluateJavascript("typeof mobileBack === 'function' && mobileBack()", handled -> {
            if (!"true".equals(handled)) finish();
        });
    }

    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() { mobileBack(); }

    @Override protected void onDestroy() {
        screen.destroy();
        products.close();
        super.onDestroy();
    }
}
