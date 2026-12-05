import java.util.*;

public class Main {
    static abstract class Shape {
        String label;

        Shape(String label) {
            this.label = label;
        }

        abstract double area();
    }

    static class Rect extends Shape {
        double w, h;
        Rect(String label, double w, double h) { super(label); this.w = w; this.h = h; }
        double area() { return w * h; }
    }

    static class Square extends Shape {
        double s;
        Square(String label, double s) { super(label); this.s = s; }
        double area() { return s * s; }
    }

    static class Triangle extends Shape {
        double b, h;
        Triangle(String label, double b, double h) { super(label); this.b = b; this.h = h; }
        double area() { return b * h / 2; }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        List<Shape> shapes = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            String kind = sc.next(), label = sc.next();
            if (kind.equals("R")) shapes.add(new Rect(label, sc.nextDouble(), sc.nextDouble()));
            else if (kind.equals("S")) shapes.add(new Square(label, sc.nextDouble()));
            else shapes.add(new Triangle(label, sc.nextDouble(), sc.nextDouble()));
        }
        shapes.sort((x, y) -> Double.compare(x.area(), y.area()));
        for (Shape s : shapes) System.out.println(s.label + " " + String.format("%.1f", s.area()));
    }
}
