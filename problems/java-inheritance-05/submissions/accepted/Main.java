import java.util.*;

public class Main {
    static abstract class Shape {
        abstract String name();
        abstract double area();
    }

    static class Rect extends Shape {
        double w, h;
        Rect(double w, double h) { this.w = w; this.h = h; }
        String name() { return "Rect"; }
        double area() { return w * h; }
    }

    static class Square extends Shape {
        double s;
        Square(double s) { this.s = s; }
        String name() { return "Square"; }
        double area() { return s * s; }
    }

    static class Triangle extends Shape {
        double b, h;
        Triangle(double b, double h) { this.b = b; this.h = h; }
        String name() { return "Triangle"; }
        double area() { return b * h / 2; }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        List<Shape> shapes = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            String kind = sc.next();
            if (kind.equals("R")) shapes.add(new Rect(sc.nextDouble(), sc.nextDouble()));
            else if (kind.equals("S")) shapes.add(new Square(sc.nextDouble()));
            else shapes.add(new Triangle(sc.nextDouble(), sc.nextDouble()));
        }
        double total = 0;
        for (Shape s : shapes) {
            System.out.println(s.name() + " " + String.format("%.1f", s.area()));
            total += s.area();
        }
        System.out.println("total " + String.format("%.1f", total));
    }
}
