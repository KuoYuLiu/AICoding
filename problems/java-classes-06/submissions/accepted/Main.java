import java.util.*;

public class Main {
    static class Point {
        double x, y;

        Point() {
            this(0, 0);
        }

        Point(double x, double y) {
            this.x = x;
            this.y = y;
        }

        double distanceTo(Point o) {
            return Math.sqrt((x - o.x) * (x - o.x) + (y - o.y) * (y - o.y));
        }

        Point midpoint(Point o) {
            return new Point((x + o.x) / 2, (y + o.y) / 2);
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            String kind = sc.next();
            Point a, b;
            if (kind.equals("pair")) {
                a = new Point(sc.nextInt(), sc.nextInt());
                b = new Point(sc.nextInt(), sc.nextInt());
            } else {
                a = new Point();
                b = new Point(sc.nextInt(), sc.nextInt());
            }
            Point m = a.midpoint(b);
            System.out.printf("%.3f %.1f %.1f%n", a.distanceTo(b), m.x, m.y);
        }
    }
}
