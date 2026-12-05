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
        int n = sc.nextInt(), m = sc.nextInt();
        int[][] g = readGrid(sc, n, m);
        for (int i = 0; i < n; i++) {
            int s = 0;
            for (int j = 0; j < m; j++) s += g[i][j];
            System.out.println(s);
        }
        StringBuilder sb = new StringBuilder();
        for (int j = 0; j < m; j++) {
            int s = 0;
            for (int i = 0; i < n; i++) s += g[i][j];
            sb.append(j > 0 ? " " : "").append(String.format("%.1f", (double) s / n));
        }
        System.out.println(sb);
    }
}
