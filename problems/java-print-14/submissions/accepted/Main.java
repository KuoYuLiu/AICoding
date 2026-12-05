import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 1; i <= n; i++) {
            StringBuilder sb = new StringBuilder();
            for (int s = 0; s < n - i; s++) sb.append(' ');
            for (int k = 1; k <= i; k++) sb.append(k);
            for (int k = i - 1; k >= 1; k--) sb.append(k);
            System.out.println(sb);
        }
    }
}
