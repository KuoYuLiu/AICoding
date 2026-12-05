import java.util.*;

public class Main {
    static class Polynomial {
        final long[] c;

        Polynomial(long[] c) {
            this.c = c;
        }

        Polynomial add(Polynomial o) {
            long[] r = new long[Math.max(c.length, o.c.length)];
            for (int i = 0; i < c.length; i++) r[i] += c[i];
            for (int i = 0; i < o.c.length; i++) r[i] += o.c[i];
            return new Polynomial(r);
        }

        Polynomial multiply(Polynomial o) {
            long[] r = new long[c.length + o.c.length - 1];
            for (int i = 0; i < c.length; i++)
                for (int j = 0; j < o.c.length; j++) r[i + j] += c[i] * o.c[j];
            return new Polynomial(r);
        }

        long evaluate(long x) {
            long v = 0;
            for (int i = c.length - 1; i >= 0; i--) v = v * x + c[i];
            return v;
        }

        public String toString() {
            StringBuilder s = new StringBuilder();
            for (int i = c.length - 1; i >= 0; i--) {
                if (c[i] == 0) continue;
                long a = Math.abs(c[i]);
                if (s.length() == 0) s.append(c[i] < 0 ? "-" : "");
                else s.append(c[i] < 0 ? " - " : " + ");
                if (a != 1 || i == 0) s.append(a);
                if (i >= 1) s.append("x");
                if (i >= 2) s.append("^").append(i);
            }
            return s.length() == 0 ? "0" : s.toString();
        }
    }

    static Polynomial readPoly(Scanner sc) {
        int n = sc.nextInt();
        long[] c = new long[n + 1];
        for (int i = 0; i <= n; i++) c[i] = sc.nextLong();
        return new Polynomial(c);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Polynomial p = readPoly(sc), q = readPoly(sc);
        long x = sc.nextLong();
        Polynomial m = p.multiply(q);
        System.out.println(p.add(q));
        System.out.println(m);
        System.out.println(m.evaluate(x));
    }
}
