import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        RandomAccessFile f = new RandomAccessFile("recs.bin", "rw");
        f.setLength(0);
        for (int i = 0; i < 2 * n; i++) f.writeInt(sc.nextInt());
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            int k = sc.nextInt();
            if (k < 1 || k > n) {
                System.out.println("invalid");
                continue;
            }
            f.seek((long) (k - 1) * 8);
            int id = f.readInt(), score = f.readInt();
            System.out.println(id + " " + score);
        }
        f.close();
    }
}
