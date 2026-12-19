package app.ancestraly.mobile;

import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.IOException;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONException;
import org.json.JSONObject;

/** Only the local /product/GTIN route may contact Open Food Facts. */
final class ProductLookup extends SQLiteOpenHelper {
    private static final String FIELDS = "code,product_name_fr,product_name,brands,quantity,ingredients_text_fr,ingredients_text,origins,labels,last_modified_t";
    ProductLookup(Context context) { super(context, "products.db", null, 1); }
    @Override public void onCreate(SQLiteDatabase db) {
        db.execSQL("CREATE TABLE products(code TEXT PRIMARY KEY, fetched INTEGER, response TEXT)");
    }
    @Override public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {}

    private static WebResourceResponse reply(int status, String body, String source) {
        return new WebResourceResponse("application/json","UTF-8",status,status==200?"OK":"Unavailable",
            Collections.singletonMap("Cache-Control","no-store"),
            new ByteArrayInputStream(("{\"source\":\""+source+"\",\"payload\":"+body+"}").getBytes(StandardCharsets.UTF_8)));
    }
    WebResourceResponse get(String code, boolean refresh) {
        if (!code.matches("[0-9]{8}|[0-9]{12,13}")) return reply(400,"null","invalid");
        long now=System.currentTimeMillis();
        String cached=null;
        SQLiteDatabase db=getWritableDatabase();
        try (Cursor rows=db.rawQuery("SELECT response,fetched FROM products WHERE code=?",new String[]{code})) {
            if(rows.moveToFirst()) {
                cached=rows.getString(0);
                if(!refresh && now-rows.getLong(1)<86400000L) return reply(200,cached,"cache");
            }
        }
        try {
            String body=fetch(code);
            JSONObject json=new JSONObject(body);
            if(json.optInt("status",-1)==0){
                db.delete("products","code=?",new String[]{code});
                return reply(200,"{\"status\":0}","network");
            }
            String found=json.getJSONObject("product").getString("code");
            if(json.getInt("status")!=1 || !found.matches("[0-9]{8}|[0-9]{12,13}") ||
              !found.replaceFirst("^0+","").equals(code.replaceFirst("^0+",""))) throw new IOException("Unexpected product");
            ContentValues values=new ContentValues();
            values.put("code",code); values.put("response",body); values.put("fetched",now);
            db.insertWithOnConflict("products",null,values,SQLiteDatabase.CONFLICT_REPLACE);
            db.execSQL("DELETE FROM products WHERE code NOT IN (SELECT code FROM products ORDER BY fetched DESC LIMIT 200)");
            return reply(200,body,"network");
        } catch (IOException | JSONException failure) {
            return cached==null?reply(503,"null","unavailable"):reply(200,cached,"stale");
        }
    }
    private static String fetch(String code) throws IOException {
        URL url=new URL("https://world.openfoodfacts.org/api/v2/product/"+code+".json?fields="+FIELDS);
        HttpsURLConnection http=(HttpsURLConnection)url.openConnection();
        http.setInstanceFollowRedirects(false);
        http.setConnectTimeout(5000);http.setReadTimeout(6000);
        http.setRequestProperty("User-Agent","Ancestraly/0.01 (Android; app.ancestraly.mobile)");
        try {
            int status=http.getResponseCode();
            if(status!=200 && status!=404)throw new IOException("HTTP "+status);
            try(InputStream input=status==404?http.getErrorStream():http.getInputStream()){
                if(input==null)throw new IOException("Missing response");
                ByteArrayOutputStream result=new ByteArrayOutputStream();
                byte[] buf=new byte[4096];int read;
                while((read=input.read(buf))!=-1) {
                    if(result.size()+read>131072)throw new IOException("Response too large");
                    result.write(buf,0,read);
                }
                return result.toString("UTF-8");
            }
        }finally{http.disconnect();}
    }
}
