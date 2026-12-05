import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        double n = sc.nextDouble(), x = n;
        int steps = 0;
        if (n > 0) {
            while (true) {
                double next = (x + n / x) / 2;
                steps++;
                if (Math.abs(next - x) < 1e-12) {
                    x = next;
                    break;
                }
                x = next;
            }
        }
        System.out.printf("%.6f %d%n", x, steps);
    }
}
