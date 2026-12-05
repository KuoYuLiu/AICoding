import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long k = sc.nextLong();
        int[] a = new int[n], b = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        for (int i = 0; i < n; i++) b[(int) ((i + k) % n)] = a[i];
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) sb.append(b[i]).append(i + 1 < n ? " " : "");
        System.out.println(sb);
    }
}
