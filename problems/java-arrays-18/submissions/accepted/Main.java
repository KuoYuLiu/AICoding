import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String a = sc.next(), b = sc.next();
        int n = Math.max(a.length(), b.length());
        int[] d = new int[n + 1];
        for (int i = 0; i < n; i++) {
            int x = i < a.length() ? a.charAt(a.length() - 1 - i) - '0' : 0;
            int y = i < b.length() ? b.charAt(b.length() - 1 - i) - '0' : 0;
            d[i] += x + y;
            d[i + 1] += d[i] / 10;
            d[i] %= 10;
        }
        StringBuilder sb = new StringBuilder();
        for (int i = d[n] > 0 ? n : n - 1; i >= 0; i--) sb.append(d[i]);
        System.out.println(sb);
    }
}
