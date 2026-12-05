import java.util.*;
import java.io.*;

public class Main {
    static byte[] xorWith(byte[] data, byte[] key) {
        byte[] out = new byte[data.length];
        for (int i = 0; i < data.length; i++) out[i] = (byte) (data[i] ^ key[i % key.length]);
        return out;
    }

    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        byte[] key = sc.nextLine().trim().getBytes();
        int n = Integer.parseInt(sc.nextLine().trim());
        PrintWriter w = new PrintWriter(new FileWriter("plain.txt"));
        for (int i = 0; i < n; i++) w.print(sc.nextLine() + "\n");
        w.close();
        FileInputStream pin = new FileInputStream("plain.txt");
        byte[] plain = pin.readAllBytes();
        pin.close();
        FileOutputStream bout = new FileOutputStream("backup.bin");
        bout.write(xorWith(plain, key));
        bout.close();
        FileInputStream bin = new FileInputStream("backup.bin");
        byte[] backup = bin.readAllBytes();
        bin.close();
        byte[] dec = xorWith(backup, key);
        System.out.print(new String(dec));
        System.out.println(backup.length);
        System.out.println(Arrays.equals(dec, plain) ? "match" : "mismatch");
    }
}
