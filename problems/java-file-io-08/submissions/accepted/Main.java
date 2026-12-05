import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        PrintWriter out = new PrintWriter(new FileWriter("config.txt"));
        for (int i = 0; i < n; i++) out.println(sc.next());
        out.close();
        String key = sc.next(), ans = "missing", line;
        BufferedReader in = new BufferedReader(new FileReader("config.txt"));
        while ((line = in.readLine()) != null) {
            int k = line.indexOf('=');
            if (line.substring(0, k).equals(key)) {
                ans = line.substring(k + 1);
                break;
            }
        }
        in.close();
        System.out.println(ans);
    }
}
