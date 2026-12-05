import java.util.*;

public class Main {
    static class Circle {
        double r;

        Circle(double r) {
            this.r = r;
        }

        double area() {
            return Math.PI * r * r;
        }

        double circumference() {
            return 2 * Math.PI * r;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            Circle c = new Circle(sc.nextInt());
            System.out.printf("%.2f %.2f%n", c.area(), c.circumference());
        }
    }
}
