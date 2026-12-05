import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long sum = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++) {
            sum += sc.nextInt();
            if (i > 1) sb.append(" ");
            sb.append(String.format("%.1f", (double) sum / i));
        }
        System.out.println(sb);
    }
}
