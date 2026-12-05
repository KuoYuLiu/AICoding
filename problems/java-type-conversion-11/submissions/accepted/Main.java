import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        double sum = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            double g = sc.nextInt() / 25.0;
            sum += g;
            sb.append(i > 0 ? " " : "").append(String.format("%.1f", g));
        }
        System.out.println(sb);
        System.out.printf("%.2f%n", sum / n);
    }
}
