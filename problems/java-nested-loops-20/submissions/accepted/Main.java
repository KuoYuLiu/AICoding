import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int r = sc.nextInt(), c = sc.nextInt(), best = 0;
        int[][] g = new int[r][c];
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) g[i][j] = sc.nextInt();
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++)
                for (int k = 1; i + k <= r && j + k <= c; k++) {
                    boolean ok = true;
                    for (int x = i; x < i + k && ok; x++)
                        for (int y = j; y < j + k; y++)
                            if (g[x][y] == 0) {
                                ok = false;
                                break;
                            }
                    if (!ok) break;
                    best = Math.max(best, k);
                }
        System.out.println(best);
    }
}
