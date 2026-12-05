import java.util.*;

public class Main {
    static long gcdOf(long a, long b) {
        return b == 0 ? Math.abs(a) : gcdOf(b, a % b);
    }

    static long[] parseFraction(String s) {
        int k = s.indexOf('/');
        if (k < 0) throw new IllegalArgumentException("bad fraction: " + s);
        long a, b;
        try {
            a = Integer.parseInt(s.substring(0, k));
            b = Integer.parseInt(s.substring(k + 1));
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("bad fraction: " + s);
        }
        if (b == 0) throw new ArithmeticException("zero denominator: " + s);
        return new long[] {a, b};
    }

    static String show(long a, long b) {
        if (b == 0) throw new ArithmeticException("zero denominator");
        if (b < 0) {
            a = -a;
            b = -b;
        }
        long g = gcdOf(a, b);
        if (g > 0) {
            a /= g;
            b /= g;
        }
        return b == 1 ? String.valueOf(a) : a + "/" + b;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String x = sc.next(), op = sc.next(), y = sc.next();
            try {
                long[] p = parseFraction(x), r = parseFraction(y);
                long a = p[0], b = p[1], c = r[0], d = r[1];
                if (op.equals("+")) System.out.println(show(a * d + c * b, b * d));
                else if (op.equals("-")) System.out.println(show(a * d - c * b, b * d));
                else if (op.equals("*")) System.out.println(show(a * c, b * d));
                else System.out.println(show(a * d, b * c));
            } catch (IllegalArgumentException | ArithmeticException e) {
                System.out.println(e.getMessage());
            }
        }
    }
}
