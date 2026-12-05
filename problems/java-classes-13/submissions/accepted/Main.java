import java.util.*;

public class Main {
    static class Vec2 {
        final long x, y;

        Vec2(long x, long y) {
            this.x = x;
            this.y = y;
        }

        Vec2 plus(Vec2 o) {
            return new Vec2(x + o.x, y + o.y);
        }

        Vec2 minus(Vec2 o) {
            return new Vec2(x - o.x, y - o.y);
        }

        Vec2 times(long k) {
            return new Vec2(x * k, y * k);
        }

        long dot(Vec2 o) {
            return x * o.x + y * o.y;
        }

        double length() {
            return Math.sqrt((double) (x * x + y * y));
        }

        public String toString() {
            return "(" + x + ", " + y + ")";
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Vec2 a = new Vec2(sc.nextLong(), sc.nextLong()), b = new Vec2(sc.nextLong(), sc.nextLong());
        long k = sc.nextLong();
        System.out.println(a.plus(b));
        System.out.println(a.minus(b));
        System.out.println(a.times(k));
        System.out.println(a.dot(b));
        System.out.printf("%.3f%n", a.length());
    }
}
