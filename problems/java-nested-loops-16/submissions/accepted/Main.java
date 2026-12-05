import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) {
            StringBuilder sb = new StringBuilder();
            for (int j = 0; j < n; j++) {
                int d = Math.min(Math.min(i, j), Math.min(n - 1 - i, n - 1 - j));
                if (j > 0) sb.append(" ");
                sb.append(d + 1);
            }
            System.out.println(sb);
        }
    }
}
