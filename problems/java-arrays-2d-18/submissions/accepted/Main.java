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
        int[][] g = readGrid(sc, 9, 9);
        boolean ok = true;
        for (int k = 0; k < 9; k++) {
            boolean[] row = new boolean[10], col = new boolean[10], box = new boolean[10];
            for (int t = 0; t < 9; t++) {
                int a = g[k][t], b = g[t][k], c = g[k / 3 * 3 + t / 3][k % 3 * 3 + t % 3];
                if (row[a] || col[b] || box[c]) ok = false;
                row[a] = col[b] = box[c] = true;
            }
        }
        System.out.println(ok ? "valid" : "invalid");
    }
}
