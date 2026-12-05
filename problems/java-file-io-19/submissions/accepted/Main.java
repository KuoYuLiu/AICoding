import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), q = sc.nextInt();
        PrintWriter w = new PrintWriter(new FileWriter("squares.txt"));
        for (long i = 1; i <= n; i++) w.println(i * i);
        w.close();
        for (int k = 0; k < q; k++) {
            long p = sc.nextLong(), s = sc.nextLong();
            BufferedReader in = new BufferedReader(new FileReader("squares.txt"));
            StringBuilder sb = new StringBuilder();
            String line;
            long no = 0;
            while ((line = in.readLine()) != null) {
                no++;
                if (no > (p - 1) * s && no <= p * s) sb.append(sb.length() > 0 ? " " : "").append(line);
            }
            in.close();
            System.out.println(sb.length() == 0 ? "empty" : sb.toString());
        }
    }
}
