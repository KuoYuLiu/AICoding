import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long n = sc.nextLong();
        StringBuilder out = new StringBuilder();
        for (long p = 2; p * p <= n; p++) {
            if (n % p != 0) continue;
            int e = 0;
            while (n % p == 0) {
                n /= p;
                e++;
            }
            if (out.length() > 0) out.append(" * ");
            out.append(p);
            if (e > 1) out.append("^").append(e);
        }
        if (n > 1) {
            if (out.length() > 0) out.append(" * ");
            out.append(n);
        }
        System.out.println(out);
    }
}
