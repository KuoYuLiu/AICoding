import java.util.*;

public class Main {
    static double c2f(double c) {
        return c * 9 / 5 + 32;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) System.out.printf("%.1f%n", c2f(sc.nextDouble()));
    }
}
