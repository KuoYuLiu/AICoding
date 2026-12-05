import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long[][] v = new long[n][2];
        for (int i = 0; i < n; i++) {
            v[i][0] = sc.nextLong();
            v[i][1] = sc.nextLong();
        }
        Arrays.sort(v, (a, b) -> a[0] != b[0] ? Long.compare(a[0], b[0]) : Long.compare(a[1], b[1]));
        StringBuilder sb = new StringBuilder();
        long total = 0, l = v[0][0], r = v[0][1];
        for (int i = 1; i <= n; i++) {
            if (i < n && v[i][0] <= r) {
                r = Math.max(r, v[i][1]);
                continue;
            }
            sb.append(l).append(" ").append(r).append("\n");
            total += r - l;
            if (i < n) {
                l = v[i][0];
                r = v[i][1];
            }
        }
        System.out.print(sb);
        System.out.println(total);
    }
}
