import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int[] cnt = new int[101];
        for (int x : a) cnt[x]++;
        int distinct = 0;
        StringBuilder sb = new StringBuilder();
        for (int v = 0; v <= 100; v++) {
            if (cnt[v] > 0) distinct++;
            for (int k = 0; k < cnt[v]; k++) sb.append(sb.length() > 0 ? " " : "").append(v);
        }
        System.out.println(sb);
        System.out.println(distinct);
    }
}
