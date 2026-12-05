import java.util.*;

public class Main {
    static abstract class Shape {
        String name;

        Shape(String name) {
            this.name = name;
        }

        abstract boolean contains(long x, long y);
    }

    static class Rect extends Shape {
        private long x1, y1, x2, y2;

        Rect(String name, long a, long b, long c, long d) {
            super(name);
            x1 = Math.min(a, c);
            y1 = Math.min(b, d);
            x2 = Math.max(a, c);
            y2 = Math.max(b, d);
        }

        boolean contains(long x, long y) {
            return x1 <= x && x <= x2 && y1 <= y && y <= y2;
        }
    }

    static class Circle extends Shape {
        private long cx, cy, r;

        Circle(String name, long cx, long cy, long r) {
            super(name);
            this.cx = cx;
            this.cy = cy;
            this.r = r;
        }

        boolean contains(long x, long y) {
            long dx = x - cx, dy = y - cy;
            return dx * dx + dy * dy <= r * r;
        }
    }

    static class Triangle extends Shape {
        private long[] xs = new long[3], ys = new long[3];

        Triangle(String name, long[] p) {
            super(name);
            for (int i = 0; i < 3; i++) {
                xs[i] = p[2 * i];
                ys[i] = p[2 * i + 1];
            }
        }

        private static long cross(long ax, long ay, long bx, long by, long px, long py) {
            return (bx - ax) * (py - ay) - (by - ay) * (px - ax);
        }

        boolean contains(long x, long y) {
            boolean neg = false, pos = false;
            for (int i = 0; i < 3; i++) {
                int j = (i + 1) % 3;
                long c = cross(xs[i], ys[i], xs[j], ys[j], x, y);
                if (c < 0) neg = true;
                if (c > 0) pos = true;
            }
            return !(neg && pos);
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        List<Shape> shapes = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            String kind = sc.next(), name = sc.next();
            if (kind.equals("R")) {
                shapes.add(new Rect(name, sc.nextLong(), sc.nextLong(), sc.nextLong(), sc.nextLong()));
            } else if (kind.equals("C")) {
                shapes.add(new Circle(name, sc.nextLong(), sc.nextLong(), sc.nextLong()));
            } else {
                long[] p = new long[6];
                for (int k = 0; k < 6; k++) p[k] = sc.nextLong();
                shapes.add(new Triangle(name, p));
            }
        }
        int q = sc.nextInt();
        for (int i = 0; i < q; i++) {
            long x = sc.nextLong(), y = sc.nextLong();
            List<String> hits = new ArrayList<>();
            for (Shape s : shapes) {
                if (s.contains(x, y)) hits.add(s.name);
            }
            System.out.println(hits.isEmpty() ? "none" : String.join(" ", hits));
        }
    }
}
