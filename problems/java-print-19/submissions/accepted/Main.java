import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        StringBuilder sb = new StringBuilder("   |");
        for (int j = 1; j <= n; j++) sb.append(String.format("%4d", j));
        System.out.println(sb);
        System.out.println("---+" + "-".repeat(4 * n));
        for (int i = 1; i <= n; i++) {
            sb = new StringBuilder(String.format("%2d |", i));
            for (int j = 1; j <= n; j++) sb.append(String.format("%4d", i * j));
            System.out.println(sb);
        }
    }
}
