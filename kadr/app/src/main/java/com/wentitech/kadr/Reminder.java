package com.wentitech.kadr;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;

import java.util.Arrays;
import java.util.Calendar;

/** Jedno przypomnienie dziennie, z hakiem zostawionym po ostatniej sesji. */
public class Reminder extends BroadcastReceiver {
    private static final String FIRE = "com.wentitech.kadr.REMIND", CHANNEL = "pisanie";

    static void save(Context c, boolean on, int hour, int minute, String days, String text) {
        prefs(c).edit().putBoolean("on", on).putInt("h", hour).putInt("m", minute).putString("days", days).putString("text", text).apply();
        schedule(c);
    }

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("reminder", Context.MODE_PRIVATE);
    }

    private static void schedule(Context c) {
        SharedPreferences p = prefs(c);
        AlarmManager am = c.getSystemService(AlarmManager.class);
        PendingIntent pi = PendingIntent.getBroadcast(c, 1, new Intent(c, Reminder.class).setAction(FIRE), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.cancel(pi);
        String days = p.getString("days", "");
        if (!p.getBoolean("on", false) || days.isEmpty()) return;
        Calendar t = Calendar.getInstance();
        t.set(Calendar.HOUR_OF_DAY, p.getInt("h", 21));
        t.set(Calendar.MINUTE, p.getInt("m", 0));
        t.set(Calendar.SECOND, 0);
        for (int i = 0; i < 8; i++) {
            if (t.getTimeInMillis() > System.currentTimeMillis() && Arrays.asList(days.split(",")).contains(String.valueOf(weekday(t)))) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t.getTimeInMillis(), pi);
                return;
            }
            t.add(Calendar.DAY_OF_MONTH, 1);
        }
    }

    /** 1 = poniedziałek … 7 = niedziela, tak jak w aplikacji. */
    private static int weekday(Calendar t) {
        return (t.get(Calendar.DAY_OF_WEEK) + 5) % 7 + 1;
    }

    @Override
    public void onReceive(Context c, Intent i) {
        SharedPreferences p = prefs(c);
        if (FIRE.equals(i.getAction()) && p.getBoolean("on", false)) {
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            nm.createNotificationChannel(new NotificationChannel(CHANNEL, c.getString(R.string.channel), NotificationManager.IMPORTANCE_DEFAULT));
            String text = p.getString("text", "");
            PendingIntent open = PendingIntent.getActivity(c, 2, new Intent(c, MainActivity.class).setAction(Intent.ACTION_MAIN), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            nm.notify(1, new Notification.Builder(c, CHANNEL).setSmallIcon(R.drawable.ic_note).setContentTitle(c.getString(R.string.remind_title)).setContentText(text)
                    .setStyle(new Notification.BigTextStyle().bigText(text)).setContentIntent(open).setAutoCancel(true).build());
        }
        schedule(c);
    }
}
