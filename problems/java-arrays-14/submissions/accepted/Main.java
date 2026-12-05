import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int v = sc.nextInt(), len = 0;
        for (int i = 0; i < n; i++)
            if (a[i] != v) a[len++] = a[i];
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < len; i++) sb.append(a[i]).append(i + 1 < len ? " " : "");
        System.out.println(len == 0 ? "empty" : sb.toString());
        System.out.println(len);
    }
}
