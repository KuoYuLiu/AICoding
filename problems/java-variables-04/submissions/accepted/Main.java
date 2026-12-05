import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        final double PI = 3.14159;
        double r = sc.nextDouble();
        System.out.printf("%.2f%n%.2f%n", 2 * PI * r, PI * r * r);
    }
}
