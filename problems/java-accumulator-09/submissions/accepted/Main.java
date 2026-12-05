import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        double h = 0;
        for (int i = 1; i <= n; i++) h += 1.0 / i;
        System.out.printf("%.6f%n", h);
    }
}
