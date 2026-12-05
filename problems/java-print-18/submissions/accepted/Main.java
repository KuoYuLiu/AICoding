import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int w = String.valueOf(n).length();
        for (int i = 1; i <= n; i++) {
            int v = sc.nextInt();
            String line = String.format("%" + w + "d |", i);
            if (v > 0) line += " " + "#".repeat(v);
            System.out.println(line);
        }
    }
}
