import java.util.*;

public class Main {
    static int n, k, total = 0;
    static int[] cur;
    static StringBuilder out = new StringBuilder();

    static void choose(int start, int depth) {
        if (depth == k) {
            for (int i = 0; i < k; i++) out.append(cur[i]).append(i + 1 < k ? " " : "\n");
            total++;
            return;
        }
        for (int v = start; v <= n; v++) {
            cur[depth] = v;
            choose(v + 1, depth + 1);
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        n = sc.nextInt();
        k = sc.nextInt();
        cur = new int[k];
        choose(1, 0);
        System.out.print(out);
        System.out.println(total);
    }
}
