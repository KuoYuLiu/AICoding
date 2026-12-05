import java.util.*;

public class Main {
    static class Fraction {
        final long num, den;

        Fraction(long a, long b) {
            if (b < 0) {
                a = -a;
                b = -b;
            }
            long g = gcd(Math.abs(a), b);
            num = a / g;
            den = b / g;
        }

        Fraction add(Fraction o) {
            return new Fraction(num * o.den + o.num * den, den * o.den);
        }

        Fraction multiply(Fraction o) {
            return new Fraction(num * o.num, den * o.den);
        }

        public String toString() {
            return den == 1 ? String.valueOf(num) : num + "/" + den;
        }

        private static long gcd(long a, long b) {
            return b == 0 ? a : gcd(b, a % b);
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            Fraction x = new Fraction(sc.nextLong(), sc.nextLong());
            String op = sc.next();
            Fraction y = new Fraction(sc.nextLong(), sc.nextLong());
            System.out.println(op.equals("+") ? x.add(y) : x.multiply(y));
        }
    }
}
