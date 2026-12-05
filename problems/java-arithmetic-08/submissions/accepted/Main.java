import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double P = sc.nextDouble(), r = sc.nextDouble();
        int n = sc.nextInt();
        double simple = P * (1 + r * n / 100), comp = P * Math.pow(1 + r / 100, n);
        System.out.printf("%.2f%n%.2f%n%.2f%n", simple, comp, comp - simple);
    }
}
