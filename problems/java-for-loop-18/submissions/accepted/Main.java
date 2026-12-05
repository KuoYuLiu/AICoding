import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), k = sc.nextInt();
        long[] p = new long[n];
        for (int i = 0; i < n; i++) p[i] = sc.nextLong();
        double[] ma = new double[n];
        long s = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            s += p[i];
            if (i >= k) s -= p[i - k];
            ma[i] = i >= k - 1 ? (double) s / k : -1;
            if (i > 0) sb.append(' ');
            sb.append(ma[i] < 0 ? "-" : String.format("%.2f", ma[i]));
        }
        int cross = 0;
        for (int i = 1; i < n; i++)
            if (ma[i - 1] >= 0 && p[i - 1] < ma[i - 1] && p[i] > ma[i]) cross++;
        System.out.println(sb);
        System.out.println(cross);
    }
}
