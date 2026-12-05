import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double x = sc.nextDouble();
        System.out.printf("%.3f%n", x);
        System.out.printf("%12.1f%n", x * x);
        System.out.printf("%06d%n", (int) x);
    }
}
