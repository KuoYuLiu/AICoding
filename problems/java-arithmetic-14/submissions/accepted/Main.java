import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        long a = sc.nextLong(), b = sc.nextLong(), c = sc.nextLong();
        if (a + b <= c || a + c <= b || b + c <= a) {
            System.out.println("invalid");
            return;
        }
        if (a == b && b == c) System.out.println("equilateral");
        else if (a == b || b == c || a == c) System.out.println("isosceles");
        else System.out.println("scalene");
        boolean right = a * a + b * b == c * c || a * a + c * c == b * b || b * b + c * c == a * a;
        System.out.println(right ? "right" : "not right");
        double s = (a + b + c) / 2.0;
        System.out.printf("%.2f%n", Math.sqrt(s * (s - a) * (s - b) * (s - c)));
    }
}
