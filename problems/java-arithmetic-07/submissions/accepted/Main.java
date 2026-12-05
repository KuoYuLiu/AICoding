import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double a = sc.nextDouble(), b = sc.nextDouble(), c = sc.nextDouble();
        double d = b * b - 4 * a * c;
        if (d < 0) System.out.println("no real root");
        else if (d == 0) System.out.printf("%.2f%n", -b / (2 * a) + 0.0);
        else {
            double r1 = (-b + Math.sqrt(d)) / (2 * a), r2 = (-b - Math.sqrt(d)) / (2 * a);
            System.out.printf("%.2f %.2f%n", Math.max(r1, r2), Math.min(r1, r2));
        }
    }
}
