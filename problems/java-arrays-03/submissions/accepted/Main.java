import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        long sum = 0;
        for (int i = 0; i < n; i++) {
            a[i] = sc.nextInt();
            sum += a[i];
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if ((long) a[i] * n > sum) {
                if (sb.length() > 0) sb.append(" ");
                sb.append(a[i]);
            }
        }
        System.out.println(sb.length() == 0 ? "none" : sb.toString());
    }
}
