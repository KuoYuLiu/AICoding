import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong();
        boolean any = false;
        for (long x = 2; x <= n; x++) {
            long s = 1;
            for (long d = 2; d * d <= x; d++)
                if (x % d == 0) {
                    s += d;
                    if (d != x / d) s += x / d;
                }
            if (s != x) continue;
            StringBuilder sb = new StringBuilder(x + ":");
            boolean first = true;
            for (long d = 1; d < x; d++)
                if (x % d == 0) {
                    sb.append(first ? " " : " + ").append(d);
                    first = false;
                }
            System.out.println(sb);
            any = true;
        }
        if (!any) System.out.println("none");
    }
}
