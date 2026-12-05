import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        StringBuilder sb = new StringBuilder().append(a[0]);
        for (int i = 1; i < n; i++)
            if (a[i] != a[i - 1]) sb.append(" ").append(a[i]);
        System.out.println(sb);
    }
}
