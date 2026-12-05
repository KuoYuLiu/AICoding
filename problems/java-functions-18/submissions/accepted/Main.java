import java.util.*;

public class Main {
    static long smallestFactor(long n) {
        for (long d = 2; d * d <= n; d++)
            if (n % d == 0) return d;
        return n;
    }

    static String factorText(long n) {
        StringBuilder s = new StringBuilder();
        while (n > 1) {
            long p = smallestFactor(n);
            int e = 0;
            while (n % p == 0) {
                n /= p;
                e++;
            }
            if (s.length() > 0) s.append(" * ");
            s.append(p);
            if (e > 1) s.append("^").append(e);
        }
        return s.toString();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(factorText(sc.nextLong()));
    }
}
