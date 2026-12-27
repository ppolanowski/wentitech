package com.wentitech.kadr;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;

import java.io.File;
import java.io.FileNotFoundException;

/** Udostępnia innym aplikacjom dokładnie jeden plik: ostatnio wysłany kadr, tylko do odczytu. */
public class ShareProvider extends ContentProvider {
    static final String AUTHORITY = "com.wentitech.kadr.share", FILE = "kadr.png";

    private File file(Uri u) {
        return FILE.equals(u.getLastPathSegment()) && getContext() != null ? new File(getContext().getCacheDir(), FILE) : null;
    }

    @Override
    public boolean onCreate() {
        return true;
    }

    @Override
    public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
        File f = file(u);
        if (f == null || !"r".equals(mode)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(f, ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri u, String[] projection, String sel, String[] args, String sort) {
        File f = file(u);
        String[] cols = projection != null ? projection : new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE};
        MatrixCursor c = new MatrixCursor(cols);
        if (f == null) return c;
        Object[] row = new Object[cols.length];
        for (int i = 0; i < cols.length; i++) row[i] = OpenableColumns.DISPLAY_NAME.equals(cols[i]) ? FILE : OpenableColumns.SIZE.equals(cols[i]) ? f.length() : null;
        c.addRow(row);
        return c;
    }

    @Override
    public String getType(Uri u) {
        return "image/png";
    }

    @Override
    public Uri insert(Uri u, ContentValues v) {
        return null;
    }

    @Override
    public int delete(Uri u, String s, String[] a) {
        return 0;
    }

    @Override
    public int update(Uri u, ContentValues v, String s, String[] a) {
        return 0;
    }
}
