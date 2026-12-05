import java.util.*;

public class Main {
    static int[][] readGrid(Scanner sc, int r, int c) {
        int[][] g = new int[r][c];
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) g[i][j] = sc.nextInt();
        return g;
    }

    static String join(int[] row) {
        StringBuilder sb = new StringBuilder();
        for (int j = 0; j < row.length; j++) sb.append(j > 0 ? " " : "").append(row[j]);
        return sb.toString();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int r = sc.nextInt(), c = sc.nextInt();
        int[][] g = readGrid(sc, r, c);
        int i = sc.nextInt(), j = sc.nextInt();
        int best = g[0][0];
        for (int[] row : g)
            for (int x : row) best = Math.max(best, x);
        System.out.println(g[i - 1][j - 1]);
        System.out.println(best);
    }
}
