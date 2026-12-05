import java.util.*;
import java.io.*;

public class Main {
    static void save(String state) throws IOException {
        PrintWriter out = new PrintWriter(new FileWriter("save.txt"));
        out.println(state);
        out.close();
    }

    static String load() throws IOException {
        BufferedReader in = new BufferedReader(new FileReader("save.txt"));
        String line = in.readLine();
        in.close();
        return line;
    }

    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        save(sc.nextLine().trim());
        long a = sc.nextLong(), b = sc.nextLong(), c;
        int i = sc.nextInt();
        c = sc.nextLong();
        String[] p = load().split(" ");
        long[] v = new long[5];
        for (int k = 0; k < 5; k++) v[k] = Long.parseLong(p[k + 1]);
        v[0] += a;
        v[1] = Math.max(0, v[1] + b);
        v[1 + i] += c;
        StringBuilder sb = new StringBuilder(p[0]);
        for (long x : v) sb.append(" ").append(x);
        save(sb.toString());
        System.out.println(load());
    }
}
