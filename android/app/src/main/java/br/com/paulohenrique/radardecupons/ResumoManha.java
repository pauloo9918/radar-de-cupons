package br.com.paulohenrique.radardecupons;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Resumo da manhã (~8h): busca a lista nova de cupons no GitHub Pages
 * (com fallback para os cupons embutidos no APK) e avisa os melhores do dia.
 * Se não entrou cupom novo desde o último aviso, não incomoda.
 * Sem dependência pesada: AlarmManager inexacto, sem permissão de alarme exato.
 */
public class ResumoManha extends BroadcastReceiver {
    static final String URL_CUPONS =
            "https://pauloo9918.github.io/radar-de-cupons/data/coupons.json";
    private static final String CANAL = "resumo-manha";
    private static final String PREFS = "resumo-manha";
    private static final int HORA = 8;

    /** Agenda o próximo resumo para ~8h (janela de 30 min, sem alarme exato). */
    static void agendar(Context ctx) {
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        Calendar c = Calendar.getInstance();
        c.set(Calendar.HOUR_OF_DAY, HORA);
        c.set(Calendar.MINUTE, 0);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        if (c.getTimeInMillis() <= System.currentTimeMillis()) {
            c.add(Calendar.DAY_OF_YEAR, 1);
        }
        PendingIntent pi = PendingIntent.getBroadcast(ctx, 8,
                new Intent(ctx, ResumoManha.class),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.setWindow(AlarmManager.RTC_WAKEUP, c.getTimeInMillis(), 30 * 60 * 1000L, pi);
    }

    @Override
    public void onReceive(Context ctx, Intent intent) {
        agendar(ctx); // já deixa o de amanhã marcado
        final PendingResult pendente = goAsync();
        final Context app = ctx.getApplicationContext();
        new Thread(() -> {
            try { avisar(app); } catch (Exception ignored) { }
            pendente.finish();
        }).start();
    }

    private void avisar(Context ctx) throws Exception {
        JSONObject dados = buscarRemoto();
        if (dados == null) dados = lerEmbutido(ctx);
        if (dados == null) return;
        JSONArray cupons = dados.optJSONArray("cupons");
        if (cupons == null || cupons.length() == 0) return;

        List<JSONObject> lista = new ArrayList<>();
        Set<String> codigos = new HashSet<>();
        for (int i = 0; i < cupons.length(); i++) {
            JSONObject c = cupons.optJSONObject(i);
            if (c == null || c.optBoolean("exemplo")) continue;
            lista.add(c);
            codigos.add(c.optString("codigo"));
        }
        if (lista.isEmpty()) return;

        // Só avisa se entrou cupom novo desde o último resumo.
        SharedPreferences prefs = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        Set<String> jaAvisados = prefs.getStringSet("codigos", Collections.emptySet());
        boolean temNovo = false;
        for (String cod : codigos) if (!jaAvisados.contains(cod)) { temNovo = true; break; }
        if (!temNovo) return;

        // Melhores = maior desconto (número do texto: R$ 250, 60%...).
        lista.sort((a, b) -> Double.compare(valor(b), valor(a)));
        StringBuilder texto = new StringBuilder();
        int quantos = Math.min(3, lista.size());
        for (int i = 0; i < quantos; i++) {
            JSONObject c = lista.get(i);
            if (i > 0) texto.append('\n');
            texto.append(nomeLoja(c.optString("loja"))).append(": ")
                 .append(c.optString("desconto")).append(" · ")
                 .append(c.optString("codigo"));
        }

        NotificationManager nm =
                (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (Build.VERSION.SDK_INT >= 26) {
            nm.createNotificationChannel(new NotificationChannel(CANAL,
                    "Resumo da manhã", NotificationManager.IMPORTANCE_DEFAULT));
        }
        PendingIntent abrir = PendingIntent.getActivity(ctx, 9,
                new Intent(ctx, MainActivity.class)
                        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(ctx, CANAL) : new Notification.Builder(ctx);
        Notification n = b.setSmallIcon(R.drawable.ic_stat_radar)
                .setContentTitle("☀️ Melhores cupons de hoje")
                .setContentText(texto.toString().split("\n")[0])
                .setStyle(new Notification.BigTextStyle().bigText(texto.toString()))
                .setContentIntent(abrir)
                .setAutoCancel(true)
                .build();
        nm.notify(1, n);
        prefs.edit().putStringSet("codigos", codigos).apply();
    }

    private JSONObject buscarRemoto() {
        try {
            HttpURLConnection con = (HttpURLConnection) new URL(URL_CUPONS).openConnection();
            con.setConnectTimeout(8000);
            con.setReadTimeout(8000);
            if (con.getResponseCode() != 200) return null;
            return new JSONObject(ler(con.getInputStream()));
        } catch (Exception e) { return null; }
    }

    private JSONObject lerEmbutido(Context ctx) {
        try (InputStream in = ctx.getAssets().open("www/data/coupons.json")) {
            return new JSONObject(ler(in));
        } catch (Exception e) { return null; }
    }

    private String ler(InputStream in) throws Exception {
        StringBuilder sb = new StringBuilder();
        try (BufferedReader r = new BufferedReader(
                new InputStreamReader(in, StandardCharsets.UTF_8))) {
            String linha;
            while ((linha = r.readLine()) != null) sb.append(linha);
        }
        return sb.toString();
    }

    private double valor(JSONObject c) {
        Matcher m = Pattern.compile("[0-9]+(?:[.,][0-9]+)?")
                .matcher(c.optString("desconto"));
        if (!m.find()) return 0;
        try { return Double.parseDouble(m.group().replace(',', '.')); }
        catch (Exception e) { return 0; }
    }

    private String nomeLoja(String slug) {
        switch (slug) {
            case "mercado-livre": return "Mercado Livre";
            case "amazon": return "Amazon";
            case "shopee": return "Shopee";
            case "growth": return "Growth";
            case "ifood": return "iFood";
            case "magazine-luiza": return "Magazine Luiza";
            case "americanas": return "Americanas";
            default: return slug;
        }
    }
}
