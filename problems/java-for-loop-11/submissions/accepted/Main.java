import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= n; i++) {
            if (i % 7 == 0 || String.valueOf(i).contains("7")) continue;
            if (sb.length() > 0) sb.append(' ');
            sb.append(i);
        }
        System.out.println(sb);
    }
}
