import java.util.*;

public class Main {
    static int n;
    static int[] cur;
    static boolean[] used;
    static StringBuilder out = new StringBuilder();

    static void perm(int depth) {
        if (depth == n) {
            for (int i = 0; i < n; i++) out.append(cur[i]).append(i + 1 < n ? " " : "\n");
            return;
        }
        for (int v = 1; v <= n; v++) {
            if (used[v]) continue;
            used[v] = true;
            cur[depth] = v;
            perm(depth + 1);
            used[v] = false;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        n = sc.nextInt();
        cur = new int[n];
        used = new boolean[n + 1];
        perm(0);
        System.out.print(out);
    }
}
