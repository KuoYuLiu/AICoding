import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        DataOutputStream out = new DataOutputStream(new FileOutputStream("data.bin"));
        for (int i = 0; i < n; i++) out.writeInt(sc.nextInt());
        out.close();
        DataInputStream in = new DataInputStream(new FileInputStream("data.bin"));
        int best = 0;
        for (int i = 0; i < n; i++) {
            int x = in.readInt();
            if (i == 0 || x > best) best = x;
        }
        in.close();
        System.out.println(new File("data.bin").length());
        System.out.println(best);
    }
}
