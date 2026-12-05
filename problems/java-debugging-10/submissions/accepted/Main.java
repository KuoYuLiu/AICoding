import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int[] a = new int[100];
        int n = 0;
        while (true) {
            int x = sc.nextInt();
            if (x == -1) break;
            a[n++] = x;
        }
        System.out.println(n);
        StringBuilder sb = new StringBuilder();
        for (int i = n - 1; i >= 0; i--) sb.append(a[i]).append(i > 0 ? " " : "");
        System.out.println(sb);
    }
}
