import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        double[] v = new double[n];
        for (int i = 0; i < n; i++) v[i] = sc.nextDouble();
        int best = 1;
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i < n; i++) {
            double g = (v[i] - v[i - 1]) / v[i - 1] * 100;
            sb.append(i > 1 ? " " : "").append(String.format("%.1f", g));
            if (g > (v[best] - v[best - 1]) / v[best - 1] * 100) best = i;
        }
        System.out.println(sb);
        System.out.println(best + 1);
    }
}
