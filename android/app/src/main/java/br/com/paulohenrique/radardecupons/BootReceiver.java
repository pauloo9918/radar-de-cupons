package br.com.paulohenrique.radardecupons;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Remarca o resumo da manhã depois de reiniciar o celular ou atualizar o app. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        ResumoManha.agendar(ctx);
    }
}
