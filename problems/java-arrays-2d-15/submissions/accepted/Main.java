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
        int r = sc.nextInt(), c = sc.nextInt(), h = sc.nextInt(), w = sc.nextInt();
        int[][] g = readGrid(sc, r, c);
        int best = Integer.MIN_VALUE, bi = 0, bj = 0;
        for (int i = 0; i + h <= r; i++)
            for (int j = 0; j + w <= c; j++) {
                int s = 0;
                for (int x = i; x < i + h; x++)
                    for (int y = j; y < j + w; y++) s += g[x][y];
                if (s > best) {
                    best = s;
                    bi = i;
                    bj = j;
                }
            }
        System.out.println(best + " " + (bi + 1) + " " + (bj + 1));
    }
}
