import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), sum = 0, best = -1;
        for (int i = 0; i < n; i++) {
            int s = sc.nextInt();
            sum += s;
            if (s > best) best = s;
        }
        System.out.printf("%.2f %d%n", (double) sum / n, best);
    }
}
