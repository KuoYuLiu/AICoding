import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), m = sc.nextInt();
        int[] a = new int[n], b = new int[m], c = new int[n + m];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        for (int i = 0; i < m; i++) b[i] = sc.nextInt();
        int i = 0, j = 0, k = 0;
        while (i < n || j < m) {
            if (j >= m || (i < n && a[i] <= b[j])) c[k++] = a[i++];
            else c[k++] = b[j++];
        }
        StringBuilder sb = new StringBuilder();
        for (k = 0; k < n + m; k++) sb.append(c[k]).append(k + 1 < n + m ? " " : "");
        System.out.println(sb);
    }
}
